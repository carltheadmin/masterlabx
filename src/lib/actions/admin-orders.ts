"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, logAudit } from "@/lib/auth";
import { approvalMessageSchema, declineReasonSchema, deliverySchema, fieldErrors } from "@/lib/validation";
import { addOrderEvent, notifyUser } from "@/lib/orders";
import type { FormState } from "@/lib/actions/auth";

/**
 * Looks up the account that should receive an in-app notification for a guest
 * order. Guest orders have no user_id, so without this the customer never saw
 * "Payment approved" unless they happened to keep the tracking link.
 */
async function profileIdForEmails(...emails: (string | null | undefined)[]): Promise<string | null> {
  const candidates = emails.map((email) => email?.trim().toLowerCase()).filter((email): email is string => Boolean(email));
  if (!candidates.length) return null;
  const admin = createSupabaseAdminClient();
  for (const email of candidates) {
    const { data } = await admin.from("profiles").select("id").ilike("email", email).maybeSingle();
    if (data?.id) return data.id as string;
  }
  return null;
}

function refreshOrder(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/verification");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath("/account");
}

/**
 * Approve a receipt. The admin writes the message the customer will read on the
 * tracking page; nothing is generated automatically and no email/Drive link is
 * sent by the site. The message is saved on the order and the customer is
 * notified inside their account when they have one.
 */
export async function approvePaymentAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const orderId = formData.get("orderId");
  const message = String(formData.get("message") ?? "").replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
  if (typeof orderId !== "string" || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return { ok: false, message: "Order not found." };
  }
  const parsedMessage = approvalMessageSchema.safeParse(message);
  if (!parsedMessage.success) {
    return {
      ok: false,
      message: "Write the message the customer should see (at least 10 characters).",
      errors: { message: parsedMessage.error.issues[0]?.message ?? "Message required" },
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,account_email,status,amount_paid,amount_expected,currency,current_receipt_id,customer_name,customer_email")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return { ok: false, message: "Order not found." };
  if (!["receipt_submitted", "rejected", "pending"].includes(order.status)) {
    return { ok: false, message: "This order has already been approved." };
  }

  const now = new Date().toISOString();
  const { error } = await admin
    .from("orders")
    .update({
      status: "verified",
      verified_at: now,
      verified_by: auth.context.user.id,
      approved_at: now,
      admin_message: parsedMessage.data,
      rejection_reason: null,
      declined_at: null,
    })
    .eq("id", orderId);
  if (error) return { ok: false, message: "The order could not be approved. Please try again." };

  if (order.current_receipt_id) {
    await admin
      .from("receipts")
      .update({ status: "approved", reviewed_by: auth.context.user.id, reviewed_at: now })
      .eq("id", order.current_receipt_id);
  }

  await addOrderEvent({
    orderId,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "payment_approved",
    detail: {
      receipt_id: order.current_receipt_id,
      amount_paid: order.amount_paid,
      expected: order.amount_expected,
      message: parsedMessage.data,
    },
  });

  const notifyId = order.user_id ?? (await profileIdForEmails(order.account_email, order.customer_email));
  if (notifyId) {
    await notifyUser({
      userId: notifyId,
      title: "Payment approved",
      body: parsedMessage.data,
      titleFil: "Aprubado ang bayad",
      bodyFil: parsedMessage.data,
      type: "payment",
      orderId,
      link: `/account/orders/${orderId}`,
    });
  }

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.payment_approved",
    entity: "order",
    entityId: orderId,
    detail: { receipt_id: order.current_receipt_id, email: order.customer_email },
  });

  refreshOrder(orderId);
  return { ok: true, message: `Approved. ${order.customer_name || "The customer"} will see your message on the tracking page.` };
}

/**
 * Decline a receipt. The reason is required, saved on the order, and shown to
 * the customer on their tracking page, where they can upload a corrected
 * receipt and put the order back in the queue.
 */
export async function declineReceiptAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const orderId = formData.get("orderId");
  const reason = String(formData.get("reason") ?? "").replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
  if (typeof orderId !== "string" || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return { ok: false, message: "Order not found." };
  }
  const parsedReason = declineReasonSchema.safeParse(reason);
  if (!parsedReason.success) {
    return {
      ok: false,
      message: "Explain why the payment could not be verified (at least 10 characters).",
      errors: { reason: parsedReason.error.issues[0]?.message ?? "Reason required" },
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,account_email,status,current_receipt_id,customer_name,customer_email")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return { ok: false, message: "Order not found." };
  if (!["receipt_submitted", "rejected", "pending"].includes(order.status)) {
    return { ok: false, message: "Only an order that is still awaiting verification can be declined." };
  }

  const now = new Date().toISOString();
  const { error } = await admin
    .from("orders")
    .update({
      status: "rejected",
      rejection_reason: parsedReason.data,
      declined_at: now,
      verified_at: null,
      verified_by: null,
      approved_at: null,
      admin_message: null,
    })
    .eq("id", order.id);
  if (error) return { ok: false, message: "The order could not be declined. Please try again." };

  if (order.current_receipt_id) {
    await admin
      .from("receipts")
      .update({
        status: "rejected",
        admin_note: parsedReason.data,
        reviewed_by: auth.context.user.id,
        reviewed_at: now,
      })
      .eq("id", order.current_receipt_id);
  }

  await addOrderEvent({
    orderId: order.id,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "payment_declined",
    detail: { receipt_id: order.current_receipt_id, reason: parsedReason.data },
  });

  const declineNotifyId = order.user_id ?? (await profileIdForEmails(order.account_email, order.customer_email));
  if (declineNotifyId) {
    await notifyUser({
      userId: declineNotifyId,
      title: "Payment could not be verified",
      body: parsedReason.data,
      titleFil: "Hindi ma-verify ang bayad",
      bodyFil: parsedReason.data,
      type: "payment",
      orderId: order.id,
      link: `/account/orders/${order.id}`,
    });
  }

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.payment_declined",
    entity: "order",
    entityId: order.id,
    detail: { receipt_id: order.current_receipt_id, reason: parsedReason.data },
  });

  refreshOrder(order.id);
  return { ok: true, message: "Declined. The customer can see your reason and upload a corrected receipt." };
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
    .select("id,order_code,user_id,account_email,status,customer_email,product_name")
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

  const deliveredNotifyId = order.user_id ?? (await profileIdForEmails(order.account_email, order.customer_email));
  if (deliveredNotifyId) await notifyUser({
    userId: deliveredNotifyId,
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
