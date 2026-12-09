"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, logAudit } from "@/lib/auth";
import { rejectionSchema, deliverySchema, fieldErrors } from "@/lib/validation";
import { addOrderEvent, notifyUser } from "@/lib/orders";
import type { FormState } from "@/lib/actions/auth";

function refreshOrder(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/verification");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath("/account");
}

export async function approvePaymentAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) redirect("/admin");
  const orderId = String(formData.get("orderId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) redirect("/admin/verification");

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,status,amount_paid,amount_expected,currency,payment_method,product_name,current_receipt_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) redirect("/admin/verification");
  if (!["receipt_submitted", "rejected"].includes(order.status) || !order.current_receipt_id) {
    redirect(`/admin/orders/${orderId}?error=not_reviewable`);
  }

  await admin
    .from("orders")
    .update({
      status: "verified",
      verified_at: new Date().toISOString(),
      verified_by: auth.context.user.id,
      rejection_reason: null,
    })
    .eq("id", orderId);

  await admin
    .from("receipts")
    .update({ status: "approved", reviewed_by: auth.context.user.id, reviewed_at: new Date().toISOString() })
    .eq("id", order.current_receipt_id);

  await addOrderEvent({
    orderId,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "payment_verified",
    detail: { receipt_id: order.current_receipt_id, amount_paid: order.amount_paid, expected: order.amount_expected },
  });

  await notifyUser({
    userId: order.user_id,
    title: "Payment verified",
    body: `Your payment for ${order.order_code} was verified. Your product will be sent manually to your registered Gmail. Check Inbox, Spam, and Promotions.`,
    titleFil: "Na-verify ang bayad",
    bodyFil: `Na-verify ang bayad mo para sa ${order.order_code}. Manu-manong ipapadala ang produkto sa iyong rehistradong Gmail. Tingnan ang Inbox, Spam, at Promotions.`,
    type: "payment",
    orderId,
    link: `/account/orders/${orderId}`,
  });

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.payment_verified",
    entity: "order",
    entityId: orderId,
    detail: { receipt_id: order.current_receipt_id },
  });

  refreshOrder(orderId);
  redirect(`/admin/orders/${orderId}?verified=1`);
}

export async function rejectPaymentAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };
  const parsed = rejectionSchema.safeParse({
    orderId: formData.get("orderId"),
    receiptId: formData.get("receiptId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return { ok: false, message: "Give the customer a clear reason (at least 10 characters).", errors: fieldErrors(parsed.error) };

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,status,current_receipt_id")
    .eq("id", parsed.data.orderId)
    .maybeSingle();
  if (!order) return { ok: false, message: "Order not found." };
  if (order.current_receipt_id !== parsed.data.receiptId) return { ok: false, message: "That receipt is not the current one for this order." };
  if (!["receipt_submitted", "rejected"].includes(order.status)) {
    return { ok: false, message: "This order is not waiting for payment review." };
  }

  await admin
    .from("orders")
    .update({ status: "rejected", rejection_reason: parsed.data.reason, verified_at: null, verified_by: null })
    .eq("id", order.id);

  await admin
    .from("receipts")
    .update({
      status: "rejected",
      admin_note: parsed.data.reason,
      reviewed_by: auth.context.user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.receiptId);

  await addOrderEvent({
    orderId: order.id,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "receipt_rejected",
    detail: { receipt_id: parsed.data.receiptId, reason: parsed.data.reason },
  });

  await notifyUser({
    userId: order.user_id,
    title: "Receipt needs attention",
    body: `Your receipt for ${order.order_code} was rejected. Reason: ${parsed.data.reason}. Please submit a corrected receipt.`,
    titleFil: "Kailangan ng atensyon ang resibo",
    bodyFil: `Tinanggihan ang resibo mo para sa ${order.order_code}. Dahilan: ${parsed.data.reason}. Mangyaring magsumite ng tamang resibo.`,
    type: "payment",
    orderId: order.id,
    link: `/account/orders/${order.id}`,
  });

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.receipt_rejected",
    entity: "order",
    entityId: order.id,
    detail: { receipt_id: parsed.data.receiptId },
  });

  refreshOrder(order.id);
  return { ok: true, message: "Receipt rejected. The customer can now submit a corrected receipt." };
}

export async function markDeliveredAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };
  const parsed = deliverySchema.safeParse({
    orderId: formData.get("orderId"),
    confirmed: formData.get("confirmed"),
    deliveryNote: formData.get("deliveryNote") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, message: "You must confirm the Gmail delivery before marking this order delivered." };
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,status,customer_email,product_name")
    .eq("id", parsed.data.orderId)
    .maybeSingle();
  if (!order) return { ok: false, message: "Order not found." };
  if (order.status !== "verified") {
    return { ok: false, message: "Only orders with a verified payment can be marked delivered." };
  }

  const deliveredAt = new Date().toISOString();
  await admin
    .from("orders")
    .update({
      status: "delivered",
      delivered_at: deliveredAt,
      delivered_by: auth.context.user.id,
      delivery_confirmed: true,
      delivery_note: parsed.data.deliveryNote ?? "",
    })
    .eq("id", order.id);

  await addOrderEvent({
    orderId: order.id,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "delivered",
    detail: { delivered_at: deliveredAt, delivered_by: auth.context.user.id, email: order.customer_email, note: parsed.data.deliveryNote ?? "" },
  });

  await notifyUser({
    userId: order.user_id,
    title: "Product delivered",
    body: `Your order ${order.order_code} for ${order.product_name} was sent to ${order.customer_email}. Check Inbox, Spam, and Promotions.`,
    titleFil: "Naihatid ang produkto",
    bodyFil: `Ipinadala ang order ${order.order_code} para sa ${order.product_name} sa ${order.customer_email}. Tingnan ang Inbox, Spam, at Promotions.`,
    type: "delivery",
    orderId: order.id,
    link: `/account/orders/${order.id}`,
  });

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.delivered",
    entity: "order",
    entityId: order.id,
    detail: { delivered_at: deliveredAt },
  });

  refreshOrder(order.id);
  return { ok: true, message: "Order marked delivered. The customer was notified to check Gmail Inbox, Spam, and Promotions." };
}

export async function updateCustomerAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/customers");

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin.from("profiles").select("role,email").eq("id", id).maybeSingle();
  if (!profile || profile.role === "admin") redirect("/admin/customers");

  if (action === "block" || action === "unblock") {
    await admin.from("profiles").update({ is_blocked: action === "block" }).eq("id", id);
    await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: `customer.${action}`, entity: "profile", entityId: id });
  }

  revalidatePath("/admin/customers");
  redirect("/admin/customers?saved=1");
}
