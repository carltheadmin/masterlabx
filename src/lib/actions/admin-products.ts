"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, logAudit } from "@/lib/auth";
import { productDraftSchema, categorySchema, faqSchema, fieldErrors } from "@/lib/validation";
import { isValidSampleVideoUrl } from "@/lib/format";
import { parseLines } from "@/lib/admin";
import type { FormState } from "@/lib/actions/auth";
import { processProductNotificationQueue } from "@/lib/product-notifications";
import { cleanProductCopy, cleanProductCopyList } from "@/lib/product-copy";

function revalidateStore(slug?: string) {
  for (const path of ["/", "/store", "/admin/products", "/admin/categories", "/admin", slug ? `/product/${slug}` : "/store"]) {
    revalidatePath(path);
  }
}

async function consumeUploads(ids: string[], adminId: string) {
  if (!ids.length) return [] as { id: string; bucket: string; path: string; original_name: string; mime_type: string; size_bytes: number }[];
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("upload_sessions")
    .select("id,bucket,path,original_name,mime_type,size_bytes")
    .in("id", ids)
    .eq("user_id", adminId)
    .eq("consumed", false);
  return (data ?? []) as { id: string; bucket: string; path: string; original_name: string; mime_type: string; size_bytes: number }[];
}

export async function saveProductAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const parsed = productDraftSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    nameFil: formData.get("nameFil") ?? "",
    slug: formData.get("slug"),
    shortDesc: formData.get("shortDesc"),
    shortDescFil: formData.get("shortDescFil") ?? "",
    fullDesc: formData.get("fullDesc"),
    fullDescFil: formData.get("fullDescFil") ?? "",
    pricePhp: formData.get("pricePhp") ?? "",
    priceUsd: formData.get("priceUsd") ?? "",
    isFree: formData.get("isFree") ?? "false",
    expectedReleaseDate: formData.get("expectedReleaseDate") ?? "",
    categoryId: formData.get("categoryId"),
    features: formData.get("features") ?? "",
    featuresFil: formData.get("featuresFil") ?? "",
    benefits: formData.get("benefits") ?? "",
    benefitsFil: formData.get("benefitsFil") ?? "",
    sampleVideoUrl: formData.get("sampleVideoUrl") ?? "",
    sampleVideoTitle: formData.get("sampleVideoTitle") ?? "",
    requiresSkillNote: formData.get("requiresSkillNote") ?? "",
    status: formData.get("status") ?? "draft",
    isFeatured: formData.get("isFeatured") ?? "false",
    isNew: formData.get("isNew") ?? "false",
    banners: formData.getAll("bannerUpload").filter(Boolean).slice(0, 1),
    skillFiles: formData.getAll("skillUpload").filter(Boolean).slice(0, 1),
    sampleVideoFiles: formData.getAll("sampleVideoUpload").filter(Boolean).slice(0, 1),
    removeBanner: formData.get("removeBanner") ?? "false",
    // UploadField emits `${hiddenName}Removed` when the admin clears a file.
    removeSampleVideo: formData.get("sampleVideoUploadRemoved") ?? "false",
  });

  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }
  const data = parsed.data;
  const copy = {
    shortDesc: cleanProductCopy(data.shortDesc),
    shortDescFil: cleanProductCopy(data.shortDescFil ?? ""),
    fullDesc: cleanProductCopy(data.fullDesc),
    fullDescFil: cleanProductCopy(data.fullDescFil ?? ""),
    features: cleanProductCopyList(parseLines(data.features ?? "")),
    featuresFil: cleanProductCopyList(parseLines(data.featuresFil ?? "")),
    benefits: cleanProductCopyList(parseLines(data.benefits ?? "")),
    benefitsFil: cleanProductCopyList(parseLines(data.benefitsFil ?? "")),
  };
  if (data.status === "published" && (copy.shortDesc.length < 20 || copy.fullDesc.length < 40)) {
    return { ok: false, message: "Describe what the Claude Skill does and remove any legacy bonus-file claims before publishing." };
  }
  const hasSampleUpload = data.sampleVideoFiles.length > 0;
  if (!hasSampleUpload && data.sampleVideoUrl && !isValidSampleVideoUrl(data.sampleVideoUrl)) {
    return {
      ok: false,
      message: "That sample video link is not usable. Upload an MP4 instead.",
      errors: { sampleVideoUrl: "Use a direct MP4/WebM link, or upload a video." },
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: category } = await admin.from("categories").select("id").eq("id", data.categoryId).maybeSingle();
  if (!category) return { ok: false, message: "Choose a valid niche.", errors: { categoryId: "Choose a niche." } };

  const isUpdate = Boolean(data.id);
  let existing: Record<string, unknown> | null = null;
  if (isUpdate) {
    const { data: found } = await admin.from("products").select("*").eq("id", data.id!).maybeSingle();
    if (!found) return { ok: false, message: "That product no longer exists." };
    existing = found;
  }

  const pricePhp = data.pricePhp ? Number(data.pricePhp) : null;
  const priceUsd = data.priceUsd ? Number(data.priceUsd) : 0;
  if (data.status === "published" && data.isFree !== "true" && pricePhp === null && priceUsd <= 0) {
    return { ok: false, message: "Paid products need a PHP or USD price.", errors: { pricePhp: "Add a price." } };
  }

  const banners = await consumeUploads(data.banners, auth.context.user.id);
  const skills = await consumeUploads(data.skillFiles, auth.context.user.id);
  const sampleVideos = await consumeUploads(data.sampleVideoFiles, auth.context.user.id);

  const bannerPath = banners[0]?.path ?? (data.removeBanner === "true" ? null : (existing?.banner_path as string | null) ?? null);
  const skillPath = skills[0]?.path ?? (existing?.skill_file_path as string | null) ?? null;

  // The sample video is optional. An upload replaces the stored file (the old
  // object is deleted below); removing it clears both the path and any legacy URL.
  const sampleUpload = sampleVideos[0] ?? null;
  const sampleVideoPath = sampleUpload?.path ?? (existing?.sample_video_path as string | null) ?? null;
  const sampleVideoCleared = data.removeSampleVideo === "true" && !sampleUpload;
  const finalSamplePath = sampleVideoCleared ? null : sampleVideoPath;
  const finalSampleUrl = sampleUpload ? null : sampleVideoCleared ? null : (data.sampleVideoUrl || null);

  if (data.status === "published" && !skillPath) {
    return { ok: false, message: "Upload the private Claude Skill file before publishing this product." };
  }

  const now = new Date().toISOString();
  const publishedAt =
    data.status === "published"
      ? ((existing?.published_at as string | null) ?? now)
      : (existing?.published_at as string | null) ?? null;

  const payload = {
    slug: data.slug,
    name: data.name,
    name_fil: data.nameFil ?? "",
    short_desc: copy.shortDesc,
    short_desc_fil: copy.shortDescFil,
    full_desc: copy.fullDesc,
    full_desc_fil: copy.fullDescFil,
    price_php: pricePhp,
    price_usd: priceUsd,
    is_free: data.isFree === "true",
    category_id: data.categoryId,
    features: copy.features,
    features_fil: copy.featuresFil,
    benefits: copy.benefits,
    benefits_fil: copy.benefitsFil,
    sample_video_url: finalSampleUrl,
    sample_video_path: finalSamplePath,
    sample_video_mime: sampleUpload?.mime_type ?? (finalSamplePath ? (existing?.sample_video_mime as string | null) ?? "video/mp4" : null),
    sample_video_size: sampleUpload?.size_bytes ?? (finalSamplePath ? ((existing?.sample_video_size as number | null) ?? null) : null),
    sample_video_title: data.sampleVideoTitle ?? "",
    requires_skill_note: data.requiresSkillNote ?? "",
    is_featured: data.isFeatured === "true",
    is_new: data.isNew === "true",
    notify_product_updates: formData.get("notifyProductUpdates") === "yes",
    status: data.status,
    expected_release_date: data.status === "coming_soon" ? data.expectedReleaseDate || null : null,
    published_at: data.status === "published" ? publishedAt ?? now : publishedAt,
    banner_path: bannerPath,
    skill_file_path: skillPath,
    updated_by: auth.context.user.id,
  };

  let productId = data.id ?? null;
  if (isUpdate) {
    const { error } = await admin.from("products").update(payload).eq("id", data.id!);
    if (error) return { ok: false, message: `The product could not be saved: ${error.message}` };
  } else {
    const { data: created, error } = await admin
      .from("products")
      .insert({ ...payload, created_by: auth.context.user.id })
      .select("id")
      .single();
    if (error || !created) return { ok: false, message: `The product could not be created: ${error?.message ?? "unknown error"}` };
    productId = created.id;
  }

  if (productId) {
    const { count } = await admin.from("product_versions").select("id", { count: "exact", head: true }).eq("product_id", productId);
    await admin.from("product_versions").insert({
      product_id: productId,
      changed_by: auth.context.user.id,
      version: (count ?? 0) + 1,
      snapshot: payload,
    });
    const consumedIds = [...banners, ...skills, ...sampleVideos].map((item) => item.id);
    if (consumedIds.length) {
      await admin.from("upload_sessions").update({ consumed: true }).in("id", consumedIds);
    }

    // Replacing or removing the sample video should not leave orphaned files.
    const previousSample = existing?.sample_video_path as string | null | undefined;
    if (previousSample && previousSample !== finalSamplePath) {
      await admin.storage.from("banners").remove([previousSample]);
    }
  }

  const newlyPublished = data.status === "published" && (!existing || existing.status !== "published");
  if (newlyPublished) {
    try {
      await processProductNotificationQueue(5);
    } catch (error) {
      console.error("[product-updates] Queue processor failed after publishing:", error instanceof Error ? error.message : error);
    }
  }

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: isUpdate ? "product.updated" : "product.created",
    entity: "product",
    entityId: productId ?? "",
    detail: { status: data.status, featured: data.isFeatured === "true", free: data.isFree === "true" },
  });

  revalidateStore(data.slug);
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function setProductStatusAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["draft", "published", "coming_soon", "archived"].includes(status)) return;

  const admin = createSupabaseAdminClient();
  const { data: product } = await admin.from("products").select("slug,status,published_at,is_free,skill_file_path").eq("id", id).maybeSingle();
  if (!product) return;

  if (status === "published" && !product.skill_file_path) {
    redirect(`/admin/products/${id}?error=missing_skill_file`);
  }

  const notifySubscribers = formData.get("notifyProductUpdates") === "yes";
  const { error: statusError } = await admin
    .from("products")
    .update({
      status,
      published_at: status === "published" ? product.published_at ?? new Date().toISOString() : product.published_at,
      notify_product_updates: notifySubscribers,
      updated_by: auth.context.user.id,
    })
    .eq("id", id);
  if (statusError) redirect(`/admin/products/${id}?error=save_failed`);

  if (status === "published" && product.status !== "published") {
    try {
      await processProductNotificationQueue(5);
    } catch (error) {
      console.error("[product-updates] Queue processor failed after publishing:", error instanceof Error ? error.message : error);
    }
  }

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: `product.${status}`,
    entity: "product",
    entityId: id,
  });

  revalidateStore(product.slug);
  redirect(`/admin/products/${id}?saved=1`);
}

export async function deleteProductAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  const confirmation = String(formData.get("confirm") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || confirmation !== "DELETE") {
    redirect(`/admin/products?error=confirm`);
  }

  const admin = createSupabaseAdminClient();
  const { data: product } = await admin.from("products").select("slug,banner_path,skill_file_path,masterprompt_file_path,video_guide_path").eq("id", id).maybeSingle();
  if (!product) redirect("/admin/products");

  const { count } = await admin.from("orders").select("id", { count: "exact", head: true }).eq("product_id", id);
  if ((count ?? 0) > 0) {
    await admin.from("products").update({ status: "archived" }).eq("id", id);
    redirect(`/admin/products/${id}?error=has_orders`);
  }

  const files = [product.skill_file_path, product.masterprompt_file_path, product.video_guide_path].filter(Boolean) as string[];
  if (files.length) await admin.storage.from("product-files").remove(files);
  if (product.banner_path) await admin.storage.from("banners").remove([product.banner_path]);
  await admin.from("products").delete().eq("id", id);

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "product.deleted",
    entity: "product",
    entityId: id,
    detail: { slug: product.slug },
  });

  revalidateStore(product.slug);
  redirect("/admin/products?deleted=1");
}

export async function toggleProductFlagAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  const flag = String(formData.get("flag") ?? "");
  const value = String(formData.get("value") ?? "") === "true";
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["is_featured", "is_new"].includes(flag)) return;
  const admin = createSupabaseAdminClient();
  await admin.from("products").update({ [flag]: value }).eq("id", id);
  revalidateStore();
  redirect(`/admin/products/${id}?saved=1`);
}

export async function saveCategoryAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    nameEn: formData.get("nameEn"),
    nameFil: formData.get("nameFil") ?? "",
    slug: formData.get("slug"),
    descriptionEn: formData.get("descriptionEn") ?? "",
    descriptionFil: formData.get("descriptionFil") ?? "",
    sortOrder: formData.get("sortOrder") ?? 100,
    isTrending: formData.get("isTrending") ?? "false",
    isActive: formData.get("isActive") ?? "true",
  });
  if (!parsed.success) return { ok: false, message: "Check the category fields.", errors: fieldErrors(parsed.error) };

  const admin = createSupabaseAdminClient();
  const payload = {
    name_en: parsed.data.nameEn,
    name_fil: parsed.data.nameFil ?? "",
    slug: parsed.data.slug,
    description_en: parsed.data.descriptionEn ?? "",
    description_fil: parsed.data.descriptionFil ?? "",
    sort_order: parsed.data.sortOrder,
    is_trending: parsed.data.isTrending === "true",
    is_active: parsed.data.isActive === "true",
  };
  const { error } = parsed.data.id
    ? await admin.from("categories").update(payload).eq("id", parsed.data.id)
    : await admin.from("categories").insert(payload);
  if (error) return { ok: false, message: error.message.includes("duplicate") ? "That slug is already in use." : error.message };

  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: parsed.data.id ? "category.updated" : "category.created", entity: "category", entityId: parsed.data.id ?? parsed.data.slug });
  revalidateStore();
  return { ok: true, message: "Category saved." };
}

export async function saveFaqAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };
  const parsed = faqSchema.safeParse({
    id: formData.get("id") || undefined,
    categoryEn: formData.get("categoryEn"),
    categoryFil: formData.get("categoryFil") ?? "",
    questionEn: formData.get("questionEn"),
    answerEn: formData.get("answerEn"),
    questionFil: formData.get("questionFil") ?? "",
    answerFil: formData.get("answerFil") ?? "",
    sortOrder: formData.get("sortOrder") ?? 100,
    isPublished: formData.get("isPublished") ?? "true",
  });
  if (!parsed.success) return { ok: false, message: "Check the FAQ fields.", errors: fieldErrors(parsed.error) };

  const admin = createSupabaseAdminClient();
  const payload = {
    category_en: parsed.data.categoryEn,
    category_fil: parsed.data.categoryFil ?? "",
    question_en: parsed.data.questionEn,
    answer_en: parsed.data.answerEn,
    question_fil: parsed.data.questionFil ?? "",
    answer_fil: parsed.data.answerFil ?? "",
    sort_order: parsed.data.sortOrder,
    is_published: parsed.data.isPublished === "true",
  };
  const { error } = parsed.data.id
    ? await admin.from("faqs").update(payload).eq("id", parsed.data.id)
    : await admin.from("faqs").insert(payload);
  if (error) return { ok: false, message: error.message };

  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: parsed.data.id ? "faq.updated" : "faq.created", entity: "faq", entityId: parsed.data.id ?? "" });
  revalidatePath("/faq");
  revalidatePath("/");
  revalidatePath("/admin/faqs");
  return { ok: true, message: "FAQ saved." };
}

export async function deleteFaqAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const admin = createSupabaseAdminClient();
  await admin.from("faqs").delete().eq("id", id);
  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: "faq.deleted", entity: "faq", entityId: id });
  revalidatePath("/faq");
  revalidatePath("/");
  revalidatePath("/admin/faqs");
  redirect("/admin/faqs?deleted=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const admin = createSupabaseAdminClient();
  const { count } = await admin.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if ((count ?? 0) > 0) {
    await admin.from("categories").update({ is_active: false }).eq("id", id);
    redirect("/admin/categories?archived=1");
  }
  await admin.from("categories").delete().eq("id", id);
  revalidatePath("/admin/categories");
  revalidatePath("/store");
  redirect("/admin/categories?deleted=1");
}

