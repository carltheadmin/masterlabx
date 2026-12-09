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
    features: toArray(row.features),
    features_fil: toArray(row.features_fil),
    benefits: toArray(row.benefits),
    benefits_fil: toArray(row.benefits_fil),
  };
}

const productColumns =
  "id,slug,name,name_fil,short_desc,short_desc_fil,full_desc,full_desc_fil,banner_path,banner_alt,price_usd,price_php,is_free,category_id,category,features,features_fil,benefits,benefits_fil,sample_video_url,sample_video_title,is_featured,is_new,status,published_at,sales_count,requires_skill_note,created_at,updated_at,categories(name_en,name_fil,slug)";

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
  return (data ?? []) as Faq[];
}

export async function getMyOrders(userId: string): Promise<Order[]> {
  if (!supabaseConfigured) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("orders")
    .select("*, receipts(*), products(name,slug,banner_path)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []) as unknown as Order[];
}

export async function getOrderForUser(orderId: string, userId: string): Promise<Order | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("orders")
    .select("*, receipts(*), products(name,slug,banner_path,skill_file_path,masterprompt_file_path,video_guide_path)")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  const order = data as unknown as Order;
  if (order.receipts) {
    order.receipts.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }
  return order;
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
