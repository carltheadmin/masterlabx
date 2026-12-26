import "server-only";
import { randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { OrderDelivery } from "@/lib/types";

export const PAYMENT_LABELS: Record<string, string> = {
  gcash: "GCash",
  maya: "Maya",
  gotyme: "GoTyme Bank",
  wise: "Wise",
  paypal: "PayPal",
  free: "Free product",
};

export const ACTIVE_ORDER_STATUSES = ["pending", "receipt_submitted", "rejected", "verified", "delivered"] as const;

/**
 * What the customer sees. The database keeps the internal lifecycle
 * (pending → receipt_submitted → verified → delivered) so admin history stays
 * intact, but the public tracking page only ever shows three states.
 */
export type PublicStatus = "pending" | "approved" | "declined";

export function publicStatusFor(status: string): PublicStatus {
  if (status === "verified" || status === "delivered") return "approved";
  if (status === "rejected" || status === "cancelled") return "declined";
  return "pending";
}

export function publicStatusLabel(status: PublicStatus, locale: "en" | "fil" = "en") {
  if (locale === "fil") {
    if (status === "approved") return "Aprubado";
    if (status === "declined") return "Tinanggihan";
    return "Hinihintay ang verification";
  }
  if (status === "approved") return "Approved";
  if (status === "declined") return "Declined";
  return "Pending verification";
}

/** 32 url-safe characters. This is the customer's private key to their order. */
export function newTrackingToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Constant-time-ish compare so a token cannot be guessed by timing. */
export function trackingTokenMatches(orderToken: string | null, supplied: string | null): boolean {
  if (!orderToken || !supplied) return false;
  const a = Buffer.from(orderToken);
  const b = Buffer.from(supplied);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a[index] ^ b[index];
  return diff === 0;
}

/** Signed receipt URL, only after verifying the caller owns the receipt (or is admin). */
export async function getReceiptSignedUrl(
  receiptId: string,
  viewer: { userId?: string | null; orderId?: string | null; isAdmin: boolean }
) {
  const admin = createSupabaseAdminClient();
  const { data: receipt } = await admin
    .from("receipts")
    .select("id,user_id,order_id,user_id,file_path")
    .eq("id", receiptId)
    .maybeSingle();
  if (!receipt) return null;
  const ownsIt =
    viewer.isAdmin ||
    (viewer.orderId ? receipt.order_id === viewer.orderId : false) ||
    (viewer.userId ? receipt.user_id === viewer.userId : false);
  if (!ownsIt) return null;
  const { data } = await admin.storage.from("receipts").createSignedUrl(receipt.file_path, 300);
  return data?.signedUrl ?? null;
}

export async function notifyUser(input: {
  userId: string;
  title: string;
  body: string;
  titleFil: string;
  bodyFil: string;
  type: string;
  link?: string;
  orderId?: string;
}) {
  const admin = createSupabaseAdminClient();
  await admin.from("notifications").insert({
    user_id: input.userId,
    title: input.title,
    body: input.body,
    title_fil: input.titleFil,
    body_fil: input.bodyFil,
    type: input.type,
    link: input.link ?? null,
    order_id: input.orderId ?? null,
  });
}

export async function addOrderEvent(input: {
  orderId: string;
  actorId: string | null;
  actorRole: "customer" | "admin" | "system";
  event: string;
  detail?: Record<string, unknown>;
}) {
  const admin = createSupabaseAdminClient();
  await admin.from("order_events").insert({
    order_id: input.orderId,
    actor_id: input.actorId,
    actor_role: input.actorRole,
    event: input.event,
    detail: input.detail ?? {},
  });
}

export function expectedAmountFor(
  product: { is_free: boolean; price_php: number | null; price_usd: number },
  currency: "PHP" | "USD"
): number {
  if (product.is_free) return 0;
  if (currency === "PHP") return Number(product.price_php ?? 0);
  return Number(product.price_usd ?? 0);
}

export type TrackedOrder = {
  id: string;
  order_code: string;
  status: string;
  publicStatus: PublicStatus;
  customer_name: string;
  customer_email: string;
  product_name: string;
  product_slug: string;
  product_banner_path: string | null;
  payment_method: string;
  currency: string;
  amount_expected: number | null;
  amount_paid: number | null;
  reference_id: string | null;
  paid_on: string | null;
  receipt_name: string | null;
  receipt_url: string | null;
  admin_message: string | null;
  rejection_reason: string | null;
  created_at: string;
  approved_at: string | null;
  declined_at: string | null;
  delivered_at: string | null;
  delivery: OrderDelivery | null;
};

/**
 * Reads one order for the customer-facing tracking page.
 *
 * The order code alone is not enough to open it — the caller must also hold the
 * tracking token, which is only ever handed to the browser that placed the
 * order (and re-shown on the confirmation page). Emails are masked so a shared
 * link does not leak the full address.
 */
export async function getTrackedOrder(code: string, token: string | null): Promise<TrackedOrder | null> {
  const trimmedCode = code.trim().toUpperCase();
  if (!/^MLX-[0-9]{4}-[0-9]{1,7}$/.test(trimmedCode)) return null;
  if (!token) return null;

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      "id,order_code,status,customer_name,customer_email,product_id,product_name,product_slug,payment_method,currency,amount_expected,amount_paid,reference_id,paid_on,receipt_path,admin_message,rejection_reason,created_at,approved_at,declined_at,delivered_at,tracking_token,current_receipt_id"
    )
    .eq("order_code", trimmedCode)
    .maybeSingle();

  if (!order) return null;
  if (!trackingTokenMatches(order.tracking_token as string | null, token)) return null;

  const receipt = order.current_receipt_id
    ? await admin.from("receipts").select("id,file_name").eq("id", order.current_receipt_id).maybeSingle()
    : { data: null };
  const delivery = order.status === "delivered"
    ? await admin
        .from("order_deliveries")
        .select("id,order_id,message:sent_message,drive_folder_url:sent_drive_folder_url,additional_links:sent_additional_links,email_status,sent_at")
        .eq("order_id", order.id)
        .not("sent_at", "is", null)
        .maybeSingle()
    : { data: null };
  const product = order.product_id
    ? await admin.from("products").select("banner_path").eq("id", order.product_id).maybeSingle()
    : { data: null };

  return {
    id: order.id as string,
    order_code: order.order_code as string,
    status: order.status as string,
    publicStatus: publicStatusFor(order.status as string),
    customer_name: order.customer_name as string,
    customer_email: maskEmail(order.customer_email as string),
    product_name: order.product_name as string,
    product_slug: order.product_slug as string,
    product_banner_path: (product.data?.banner_path as string | null) ?? null,
    payment_method: order.payment_method as string,
    currency: (order.currency as string) ?? "PHP",
    amount_expected: order.amount_expected === null ? null : Number(order.amount_expected),
    amount_paid: order.amount_paid === null ? null : Number(order.amount_paid),
    reference_id: (order.reference_id as string | null) ?? null,
    paid_on: (order.paid_on as string | null) ?? null,
    receipt_name: (receipt.data?.file_name as string | undefined) ?? null,
    receipt_url: order.current_receipt_id
      ? await getReceiptSignedUrl(order.current_receipt_id as string, { orderId: order.id as string, isAdmin: false })
      : null,
    admin_message: (order.admin_message as string | null) ?? null,
    rejection_reason: (order.rejection_reason as string | null) ?? null,
    created_at: order.created_at as string,
    approved_at: (order.approved_at as string | null) ?? null,
    declined_at: (order.declined_at as string | null) ?? null,
    delivered_at: (order.delivered_at as string | null) ?? null,
    delivery: (delivery.data as OrderDelivery | null) ?? null,
  };
}

export function maskEmail(email: string): string {
  if (!email.includes("@")) return "—";
  const [name, domain] = email.split("@");
  const head = name.slice(0, 2);
  return `${head}${"•".repeat(Math.max(2, Math.min(8, name.length - 2)))}@${domain}`;
}
