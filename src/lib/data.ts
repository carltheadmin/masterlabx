import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseConfigured } from "@/lib/env";
import type { Category, Faq, Order, OrderDelivery, Product, Receipt, StoreAnnouncement } from "@/lib/types";
import { cleanLegacyCopyValue, cleanProductCopy, cleanProductCopyList } from "@/lib/product-copy";

function toArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  return [];
}

export function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    ...(row as unknown as Product),
    short_desc: cleanProductCopy(String(row.short_desc ?? "")),
    short_desc_fil: cleanProductCopy(String(row.short_desc_fil ?? "")),
    full_desc: cleanProductCopy(String(row.full_desc ?? "")),
    full_desc_fil: cleanProductCopy(String(row.full_desc_fil ?? "")),
    expected_release_date: (row.expected_release_date as string | null) ?? null,
    price_usd: Number(row.price_usd ?? 0),
    price_php: row.price_php === null || row.price_php === undefined ? null : Number(row.price_php),
    notify_product_updates: row.notify_product_updates !== false,
    features: cleanProductCopyList(toArray(row.features)),
    features_fil: cleanProductCopyList(toArray(row.features_fil)),
    benefits: cleanProductCopyList(toArray(row.benefits)),
    benefits_fil: cleanProductCopyList(toArray(row.benefits_fil)),
    sample_video_path: (row.sample_video_path as string | null) ?? null,
    sample_video_mime: (row.sample_video_mime as string | null) ?? null,
    sample_video_size: row.sample_video_size === null || row.sample_video_size === undefined ? null : Number(row.sample_video_size),
  };
}

const productColumns =
  "id,slug,name,name_fil,short_desc,short_desc_fil,full_desc,full_desc_fil,banner_path,banner_alt,price_usd,price_php,is_free,category_id,category,features,features_fil,benefits,benefits_fil,sample_video_url,sample_video_path,sample_video_mime,sample_video_size,sample_video_title,is_featured,is_new,status,expected_release_date,published_at,sales_count,requires_skill_note,created_at,updated_at,categories(name_en,name_fil,slug)";

export async function getPublishedProducts(): Promise<Product[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .in("status", ["published", "coming_soon"])
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return (data as Record<string, unknown>[]).map(normalizeProduct);
}

/** Product IDs owned by the signed-in account and, when verified, its confirmed email identity. */
export async function getCustomerOwnedProducts(userId: string, verifiedEmail?: string | null): Promise<Record<string, string>> {
  const admin = createSupabaseAdminClient();
  const email = verifiedEmail?.trim().toLowerCase();
  const queries = [
    admin.from("orders").select("id,product_id").eq("user_id", userId).in("status", ["verified", "delivered"]).not("product_id", "is", null),
    ...(email ? [
      admin.from("orders").select("id,product_id").ilike("account_email", email).in("status", ["verified", "delivered"]).not("product_id", "is", null),
      admin.from("orders").select("id,product_id").ilike("customer_email", email).in("status", ["verified", "delivered"]).not("product_id", "is", null),
    ] : []),
  ];
  const results = await Promise.all(queries);
  const purchases: Record<string, string> = {};
  for (const result of results) {
    for (const row of result.data ?? []) {
      if (row.product_id && row.id) purchases[row.product_id] = row.id;
    }
  }
  return purchases;
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published")
    .eq("is_featured", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  return ((data ?? []) as Record<string, unknown>[]).map(normalizeProduct);
}

export async function getLatestProducts(limit = 3): Promise<Product[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  return ((data ?? []) as Record<string, unknown>[]).map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("products").select(productColumns).eq("slug", slug).maybeSingle();
  return data ? normalizeProduct(data as Record<string, unknown>) : null;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("products").select(productColumns).eq("id", id).maybeSingle();
  return data ? normalizeProduct(data as Record<string, unknown>) : null;
}

export async function getCategories(includeInactive = false): Promise<Category[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  let query = supabase.from("categories").select("*").order("sort_order", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);
  const { data } = await query;
  return (data ?? []) as Category[];
}

export async function getFaqs(limit?: number): Promise<Faq[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  let query = supabase
    .from("faqs")
    .select("id,category_en,category_fil,question_en,answer_en,question_fil,answer_fil,sort_order,is_published")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  // The FAQ copy is persisted as-is. Present the current brand without mutating
  // existing database rows so public pages and admin previews stay consistent.
  return ((data ?? []) as Faq[]).map((faq) => {
    const cleaned = cleanLegacyCopyValue(faq);
    return {
      ...cleaned,
      category_en: cleaned.category_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill").replace(/products? and bonuses?/gi, "Claude Skills") || "Claude Skills",
      category_fil: cleaned.category_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill").replace(/mga produkto at bonus/gi, "Mga Claude Skill file") || "Mga Claude Skill file",
      question_en: cleaned.question_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
      answer_en: cleaned.answer_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
      question_fil: cleaned.question_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
      answer_fil: cleaned.answer_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    };
  });
}

/**
 * Orders and receipts point at each other in both directions
 * (orders.current_receipt_id and receipts.order_id), so PostgREST cannot guess
 * which relationship a `receipts(*)` embed means. It rejects the request, and
 * because the pages ignored the error the result looked like "no orders".
 *
 * Rather than lean on embed-qualifier syntax, receipts are fetched with their
 * own explicit query and attached in memory. Same for every order read below.
 */
async function attachReceipts<T extends { id: string }>(orders: T[]): Promise<(T & { receipts: Receipt[] })[]> {
  if (orders.length === 0) return [];
  // This server-only helper is called only after the parent orders were
  // authorized by user_id or a verified auth email. Service-role lookup is
  // needed for guest orders whose receipts were uploaded before account claim.
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("receipts")
    .select("*")
    .in("order_id", orders.map((order) => order.id))
    .order("created_at", { ascending: false });
  if (error) console.error("[orders] receipts lookup failed:", error.message);

  const byOrder = new Map<string, Receipt[]>();
  for (const receipt of (data ?? []) as Receipt[]) {
    const list = byOrder.get(receipt.order_id) ?? [];
    list.push(receipt);
    byOrder.set(receipt.order_id, list);
  }
  return orders.map((order) => ({ ...order, receipts: byOrder.get(order.id) ?? [] }));
}

/** Delivery rows are readable to customers only after the order is delivered. */
async function attachDeliveries<T extends { id: string; status: string }>(orders: T[]): Promise<(T & { delivery: OrderDelivery | null })[]> {
  const eligible = orders.filter((order) => order.status === "delivered");
  if (eligible.length === 0) return orders.map((order) => ({ ...order, delivery: null }));
  // The input order list has already passed the account/verified-email check.
  // Keep this service-role read server-only and select only the sent snapshot.
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("order_deliveries")
    .select("id,order_id,message:sent_message,drive_folder_url:sent_drive_folder_url,additional_links:sent_additional_links,email_status,sent_at")
    .in("order_id", eligible.map((order) => order.id))
    .not("sent_at", "is", null);
  if (error) {
    console.error("[orders] delivery lookup failed:", error.message);
    return orders.map((order) => ({ ...order, delivery: null }));
  }
  const byOrder = new Map<string, OrderDelivery>();
  for (const delivery of (data ?? []) as OrderDelivery[]) byOrder.set(delivery.order_id, delivery);
  return orders.map((order) => ({ ...order, delivery: byOrder.get(order.id) ?? null }));
}

/**
 * Every order linked to the signed-in account or matching its verified email.
 * Callers omit unverified email identities so a customer cannot claim a guest
 * order merely by signing in with an unconfirmed address.
 *
 * The error string is returned so pages can say "we could not load your orders"
 * instead of rendering the cheerful empty state over a failed query.
 */
export async function getMyOrdersWithStatus(userId: string, email?: string | null): Promise<{ orders: Order[]; error: string | null }> {
  if (!supabaseConfigured) return { orders: [], error: null };
  const admin = createSupabaseAdminClient();
  const select = "*, products!orders_product_id_fkey(name,slug,banner_path)";
  const normalizedEmail = email?.trim().toLowerCase();
  // This module is server-only; callers pass only the auth user ID and an email
  // that getAuthContext has confirmed. Separate parameterized lookups avoid
  // brittle OR-filter parsing and keep guest claims limited to verified emails.
  const queries = [
    admin.from("orders").select(select).eq("user_id", userId).order("created_at", { ascending: false }),
    ...(normalizedEmail ? [
      admin.from("orders").select(select).ilike("account_email", normalizedEmail).order("created_at", { ascending: false }),
      admin.from("orders").select(select).ilike("customer_email", normalizedEmail).order("created_at", { ascending: false }),
    ] : []),
  ];
  const results = await Promise.all(queries);
  const failed = results.find((result) => result.error);
  if (failed?.error) {
    console.error("[orders] getMyOrders failed:", failed.error.message);
    return { orders: [], error: failed.error.message };
  }

  const uniqueOrders = new Map<string, Order>();
  for (const result of results) {
    for (const row of result.data ?? []) uniqueOrders.set(row.id, row as unknown as Order);
  }
  const orders = [...uniqueOrders.values()].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const withDeliveries = await attachDeliveries(await attachReceipts(orders));
  return { orders: withDeliveries as unknown as Order[], error: null };
}

export async function getMyOrders(userId: string, email?: string | null): Promise<Order[]> {
  return (await getMyOrdersWithStatus(userId, email)).orders;
}

export async function getOrderForUser(orderId: string, userId: string, email?: string | null): Promise<Order | null> {
  if (!supabaseConfigured) return null;
  const admin = createSupabaseAdminClient();
  const select = "*, products!orders_product_id_fkey(name,slug,banner_path,skill_file_path)";
  const { data: owned, error: ownedError } = await admin
    .from("orders")
    .select(select)
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();
  if (ownedError) {
    console.error("[orders] getOrderForUser failed:", ownedError.message);
    return null;
  }

  let row = owned as unknown as Order | null;
  const normalizedEmail = email?.trim().toLowerCase();
  if (!row && normalizedEmail) {
    // This server-only call receives email only when auth reports it verified.
    const [accountMatch, customerMatch] = await Promise.all([
      admin.from("orders").select(select).eq("id", orderId).ilike("account_email", normalizedEmail).maybeSingle(),
      admin.from("orders").select(select).eq("id", orderId).ilike("customer_email", normalizedEmail).maybeSingle(),
    ]);
    if (accountMatch.error || customerMatch.error) {
      console.error("[orders] getOrderForUser email lookup failed:", accountMatch.error?.message ?? customerMatch.error?.message);
      return null;
    }
    row = (accountMatch.data ?? customerMatch.data) as unknown as Order | null;
  }

  if (!row) return null;
  const [order] = await attachDeliveries(await attachReceipts([row]));
  return order as unknown as Order;
}

export async function getDeliveredProducts(userId: string) {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("orders")
    .select("id,order_code,status,product_name,product_slug,delivered_at,products(name,slug,banner_path,short_desc)")
    .eq("user_id", userId)
    .in("status", ["verified", "delivered"])
    .order("created_at", { ascending: false });
  return (data ?? []) as unknown as (Pick<Order, "id" | "order_code" | "status" | "product_name" | "product_slug" | "delivered_at"> & {
    products: { name: string; slug: string; banner_path: string | null; short_desc: string } | null;
  })[];
}

export async function getMyNotifications(userId: string, limit = 50) {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as import("@/lib/types").Notification[];
}

export async function getUnreadCount(userId: string): Promise<number> {
  if (!supabaseConfigured) return 0;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return 0;
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false);
  return count ?? 0;
}

export async function getStoreAnnouncements(userId: string, limit = 50): Promise<StoreAnnouncement[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data: announcements, error } = await supabase
    .from("store_announcements")
    .select("id,title,message,category,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !announcements?.length) return [];
  const { data: states } = await supabase
    .from("store_announcement_reads")
    .select("announcement_id,read_at")
    .eq("user_id", userId)
    .in("announcement_id", announcements.map((item) => item.id));
  const readAtById = new Map((states ?? []).map((state) => [state.announcement_id as string, state.read_at as string | null]));
  return announcements.map((item) => ({
    id: item.id as string,
    title: item.title as string,
    message: item.message as string,
    category: item.category as string,
    created_at: item.created_at as string,
    read_at: readAtById.get(item.id as string) ?? null,
  }));
}

export async function getStoreAnnouncementHistory(limit = 100): Promise<StoreAnnouncement[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("store_announcements")
    .select("id,title,message,category,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((item) => ({ ...item, read_at: null })) as StoreAnnouncement[];
}

export async function getReceiptsForOrder(orderId: string): Promise<Receipt[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("receipts").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
  return (data ?? []) as Receipt[];
}
