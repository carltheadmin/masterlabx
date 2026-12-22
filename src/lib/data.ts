import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/env";
import type { Category, Faq, Order, Product, Receipt } from "@/lib/types";

function toArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  return [];
}

export function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    ...(row as unknown as Product),
    price_usd: Number(row.price_usd ?? 0),
    price_php: row.price_php === null || row.price_php === undefined ? null : Number(row.price_php),
    notify_product_updates: row.notify_product_updates !== false,
    features: toArray(row.features),
    features_fil: toArray(row.features_fil),
    benefits: toArray(row.benefits),
    benefits_fil: toArray(row.benefits_fil),
    sample_video_path: (row.sample_video_path as string | null) ?? null,
    sample_video_mime: (row.sample_video_mime as string | null) ?? null,
    sample_video_size: row.sample_video_size === null || row.sample_video_size === undefined ? null : Number(row.sample_video_size),
  };
}

const productColumns =
  "id,slug,name,name_fil,short_desc,short_desc_fil,full_desc,full_desc_fil,banner_path,banner_alt,price_usd,price_php,is_free,category_id,category,features,features_fil,benefits,benefits_fil,sample_video_url,sample_video_path,sample_video_mime,sample_video_size,sample_video_title,is_featured,is_new,status,published_at,sales_count,requires_skill_note,created_at,updated_at,categories(name_en,name_fil,slug)";

export async function getPublishedProducts(): Promise<Product[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return (data as Record<string, unknown>[]).map(normalizeProduct);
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
  return ((data ?? []) as Faq[]).map((faq) => ({
    ...faq,
    category_en: faq.category_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    category_fil: faq.category_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    question_en: faq.question_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    answer_en: faq.answer_en.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    question_fil: faq.question_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
    answer_fil: faq.answer_fil.replace(/MasterLabX|KitHaus/gi, "FlowSkill"),
  }));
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
  const supabase = await createSupabaseServerClient();
  if (!supabase) return orders.map((order) => ({ ...order, receipts: [] }));

  const { data, error } = await supabase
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

/**
 * Every order that belongs to the signed-in account.
 *
 * An order counts as "mine" when it points at my profile, when it was placed
 * while signed in (orders.account_email), or when the delivery Gmail is the one
 * I log in with (guests often type their account address at checkout). Matching
 * on the emails is what keeps a guest order from vanishing once the customer
 * signs in — the earlier version filtered on `user_id` alone and showed an
 * empty history even though the order and its notification existed.
 *
 * The error string is returned so pages can say "we could not load your orders"
 * instead of rendering the cheerful empty state over a failed query.
 */
export async function getMyOrdersWithStatus(userId: string, email?: string | null): Promise<{ orders: Order[]; error: string | null }> {
  if (!supabaseConfigured) return { orders: [], error: null };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { orders: [], error: null };

  const filters = [`user_id.eq.${userId}`];
  if (email) {
    filters.push(`account_email.ilike.${email}`);
    filters.push(`customer_email.ilike.${email}`);
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, products!orders_product_id_fkey(name,slug,banner_path)")
    .or(filters.join(","))
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[orders] getMyOrders failed:", error.message);
    // Never let an unsupported filter hide real orders: retry on ownership only.
    const fallback = await supabase
      .from("orders")
      .select("*, products!orders_product_id_fkey(name,slug,banner_path)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (fallback.error) {
      console.error("[orders] getMyOrders fallback failed:", fallback.error.message);
      return { orders: [], error: fallback.error.message };
    }
    const rows = await attachReceipts((fallback.data ?? []) as unknown as Order[]);
    return { orders: rows as unknown as Order[], error: error.message };
  }

  const withReceipts = await attachReceipts((data ?? []) as unknown as Order[]);
  return { orders: withReceipts as unknown as Order[], error: null };
}

export async function getMyOrders(userId: string, email?: string | null): Promise<Order[]> {
  return (await getMyOrdersWithStatus(userId, email)).orders;
}

export async function getOrderForUser(orderId: string, userId: string, email?: string | null): Promise<Order | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data: owned, error: ownedError } = await supabase
    .from("orders")
    .select(
      "*, products!orders_product_id_fkey(name,slug,banner_path,skill_file_path,masterprompt_file_path,video_guide_path)"
    )
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();
  if (ownedError) {
    console.error("[orders] getOrderForUser failed:", ownedError.message);
    return null;
  }

  let row = owned as unknown as Order | null;
  if (!row && email) {
    // Guest orders placed with the same Gmail belong to this account too.
    const { data: byEmail, error: emailError } = await supabase
      .from("orders")
      .select(
        "*, products!orders_product_id_fkey(name,slug,banner_path,skill_file_path,masterprompt_file_path,video_guide_path)"
      )
      .eq("id", orderId)
      .or(`account_email.ilike.${email},customer_email.ilike.${email}`)
      .maybeSingle();
    if (emailError) console.error("[orders] getOrderForUser email lookup failed:", emailError.message);
    row = (byEmail as unknown as Order | null) ?? null;
  }

  if (!row) return null;
  const [order] = await attachReceipts([row]);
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

export async function getReceiptsForOrder(orderId: string): Promise<Receipt[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("receipts").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
  return (data ?? []) as Receipt[];
}
