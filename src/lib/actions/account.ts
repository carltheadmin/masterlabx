"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAuthContext, logAudit } from "@/lib/auth";
import { profileSchema, fieldErrors } from "@/lib/validation";
import type { FormState } from "@/lib/actions/auth";

export async function updateProfileAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await getAuthContext();
  if (!auth) return { ok: false, message: "Please log in to continue." };

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    country: formData.get("country"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ full_name: parsed.data.fullName, country: parsed.data.country, locale: parsed.data.locale })
    .eq("id", auth.user.id);
  if (error) return { ok: false, message: "The profile could not be saved. Please try again." };

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "account.profile_update", entity: "profile", entityId: auth.user.id });
  revalidatePath("/account/settings");
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function markAllNotificationsReadAction() {
  const auth = await getAuthContext();
  if (!auth) return { ok: false };
  const admin = createSupabaseAdminClient();
  await admin.from("notifications").update({ read: true }).eq("user_id", auth.user.id).eq("read", false);
  revalidatePath("/account/notifications");
  revalidatePath("/account");
  return { ok: true };
}

export async function markStoreAnnouncementReadAction(id: string) {
  const auth = await getAuthContext();
  if (!auth || !/^[0-9a-f-]{36}$/i.test(id)) return { ok: false };
  const admin = createSupabaseAdminClient();
  const { data: state } = await admin.from("store_announcement_reads").select("announcement_id,read_at").eq("announcement_id", id).eq("user_id", auth.user.id).maybeSingle();
  if (state?.read_at) return { ok: true };
  if (state) {
    const { error } = await admin.from("store_announcement_reads").update({ read_at: new Date().toISOString() }).eq("announcement_id", id).eq("user_id", auth.user.id);
    if (error) return { ok: false };
  } else {
    const { error } = await admin.from("store_announcement_reads").insert({ announcement_id: id, user_id: auth.user.id, read_at: new Date().toISOString() });
    if (error) return { ok: false };
  }
  revalidatePath("/account/notifications");
  revalidatePath("/");
  return { ok: true };
}

export async function markAllStoreAnnouncementsReadAction() {
  const auth = await getAuthContext();
  if (!auth) return { ok: false };
  const admin = createSupabaseAdminClient();
  const { data: announcements, error } = await admin.from("store_announcements").select("id");
  if (error) return { ok: false };
  const timestamp = new Date().toISOString();
  const rows = (announcements ?? []).map((item) => ({ announcement_id: item.id, user_id: auth.user.id, read_at: timestamp }));
  if (rows.length) {
    const { error: upsertError } = await admin.from("store_announcement_reads").upsert(rows, { onConflict: "announcement_id,user_id" });
    if (upsertError) return { ok: false };
  }
  revalidatePath("/account/notifications");
  revalidatePath("/");
  return { ok: true };
}

export async function markNotificationReadAction(id: string) {
  const auth = await getAuthContext();
  if (!auth) return { ok: false };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false };
  const admin = createSupabaseAdminClient();
  await admin.from("notifications").update({ read: true }).eq("id", id).eq("user_id", auth.user.id);
  revalidatePath("/account/notifications");
  return { ok: true };
}
