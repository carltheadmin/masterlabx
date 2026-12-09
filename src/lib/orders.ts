import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const PAYMENT_LABELS: Record<string, string> = {
  gcash: "GCash",
  maya: "Maya",
  gotyme: "GoTyme Bank",
  wise: "Wise",
  paypal: "PayPal",
};

export const ACTIVE_ORDER_STATUSES = ["pending", "receipt_submitted", "rejected", "verified", "delivered"] as const;

/** Signed receipt URL, only after verifying the caller owns the receipt (or is admin). */
export async function getReceiptSignedUrl(receiptId: string, viewer: { userId: string; isAdmin: boolean }) {
  const admin = createSupabaseAdminClient();
  const { data: receipt } = await admin
    .from("receipts")
    .select("id,user_id,file_path,bucket")
    .eq("id", receiptId)
    .maybeSingle();
  if (!receipt) return null;
  if (!viewer.isAdmin && receipt.user_id !== viewer.userId) return null;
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

export function expectedAmountFor(product: { is_free: boolean; price_php: number | null; price_usd: number }, currency: "PHP" | "USD"): number {
  if (product.is_free) return 0;
  if (currency === "PHP") return Number(product.price_php ?? 0);
  return Number(product.price_usd ?? 0);
}
