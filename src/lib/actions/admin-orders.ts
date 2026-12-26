"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, logAudit } from "@/lib/auth";
import { deliveryComposerSchema, declineReasonSchema, fieldErrors } from "@/lib/validation";
import { addOrderEvent, notifyUser } from "@/lib/orders";
import { sendOrderDeliveryEmail } from "@/lib/order-delivery-email";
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

/** Payment approval only unlocks the delivery composer; it never exposes delivery data. */
export async function approvePaymentAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };
  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !/^[0-9a-f-]{36}$/i.test(orderId)) return { ok: false, message: "Order not found." };

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,order_code,user_id,account_email,status,amount_paid,amount_expected,currency,current_receipt_id,customer_name,customer_email")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return { ok: false, message: "Order not found." };
  if (!["receipt_submitted", "rejected", "pending"].includes(order.status)) return { ok: false, message: "This order has already been approved." };

  const now = new Date().toISOString();
  const { data: updated, error } = await admin
    .from("orders")
    .update({
      status: "verified",
      verified_at: now,
      verified_by: auth.context.user.id,
      approved_at: now,
      admin_message: "Payment confirmed. Your digital delivery is being prepared.",
      rejection_reason: null,
      declined_at: null,
    })
    .eq("id", orderId)
    .in("status", ["receipt_submitted", "rejected", "pending"])
    .select("id")
    .maybeSingle();
  if (error?.code === "23505" || error?.message?.includes("orders_one_approved_purchase_per_product_customer")) {
    return { ok: false, message: "This customer already has an approved purchase of this Claude Skill. This order cannot be approved a second time." };
  }
  if (error || !updated) return { ok: false, message: "The order could not be approved. It may have just been reviewed by another admin." };

  if (order.current_receipt_id) {
    await admin.from("receipts").update({ status: "approved", reviewed_by: auth.context.user.id, reviewed_at: now }).eq("id", order.current_receipt_id);
  }
  const approvalMessage = "Payment verified. Your digital delivery is being prepared; the download details will appear in your order history after sending.";
  await addOrderEvent({
    orderId,
    actorId: auth.context.user.id,
    actorRole: "admin",
    event: "payment_approved",
    detail: { receipt_id: order.current_receipt_id, amount_paid: order.amount_paid, expected: order.amount_expected },
  });
  const notifyId = order.user_id ?? (await profileIdForEmails(order.account_email, order.customer_email));
  if (notifyId) await notifyUser({
    userId: notifyId,
    title: "Payment approved",
    body: approvalMessage,
    titleFil: "Aprubado ang bayad",
    bodyFil: approvalMessage,
    type: "payment",
    orderId,
    link: `/account/orders/${orderId}`,
  });
  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "order.payment_approved",
    entity: "order",
    entityId: orderId,
    detail: { receipt_id: order.current_receipt_id, email: order.customer_email },
  });
  refreshOrder(orderId);
  return { ok: true, message: "Payment approved. The delivery composer is now available." };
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

export async function sendOrderDeliveryAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const parsed = deliveryComposerSchema.safeParse({
    orderId: formData.get("orderId"),
    requestKey: formData.get("requestKey"),
    message: String(formData.get("message") ?? "").replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim(),
    driveFolderUrl: formData.get("driveFolderUrl"),
    additionalLinks: formData.get("additionalLinks") ?? "",
    resend: formData.get("resend") === "on",
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the delivery message and links.",
      errors: fieldErrors(parsed.error),
    };
  }
  const manualDelivery = formData.get("manualDelivery") === "yes";
  if (!manualDelivery && (!process.env.RESEND_API_KEY || !process.env.PRODUCT_UPDATES_FROM)) {
    return { ok: false, message: "Automatic delivery email is not configured. Send the message and Drive links through your existing email account, then use the manual confirmation button." };
  }

  const admin = createSupabaseAdminClient();
  const { data: prepared, error: prepareError } = await admin.rpc("begin_order_delivery", {
    p_order_id: parsed.data.orderId,
    p_actor_id: auth.context.user.id,
    p_request_key: parsed.data.requestKey,
    p_message: parsed.data.message,
    p_drive_folder_url: parsed.data.driveFolderUrl,
    p_additional_links: parsed.data.additionalLinks,
    p_resend: parsed.data.resend,
  });
  if (prepareError || !prepared) {
    const reason = prepareError?.message ?? "Could not save delivery details.";
    if (reason.includes("delivery_send_in_progress")) return { ok: false, message: "A delivery email is already being sent for this order. Wait a moment and reload before trying again." };
    if (reason.includes("delivery_already_sent")) return { ok: false, message: "This delivery was already sent. Reload the order page to intentionally resend it." };
    if (reason.includes("payment_not_approved")) return { ok: false, message: "Approve the payment before preparing delivery." };
    if (reason.includes("admin_required")) return { ok: false, message: "Admin access is required." };
    return { ok: false, message: "Delivery information could not be saved. Confirm the delivery migration is applied and try again." };
  }

  const job = prepared as {
    delivery_id: string;
    generation: number;
    attempt: number;
    order_code: string;
    product_name: string;
    customer_name: string;
    customer_email: string;
    first_delivery: boolean;
    already_completed?: boolean;
  };
  if (job.already_completed) {
    refreshOrder(parsed.data.orderId);
    return { ok: true, message: "This delivery request was already completed; no duplicate email was sent." };
  }

  try {
    const email = manualDelivery
      ? { emailId: `manual-confirmed:${parsed.data.requestKey}` }
      : await sendOrderDeliveryEmail({
          recipient: job.customer_email,
          customerName: job.customer_name ?? "",
          orderCode: job.order_code,
          productName: job.product_name,
          message: parsed.data.message,
          driveFolderUrl: parsed.data.driveFolderUrl,
          additionalLinks: parsed.data.additionalLinks,
          deliveryId: job.delivery_id,
          generation: job.generation,
        });

    const { data: completed, error: completeError } = await admin.rpc("complete_order_delivery", {
      p_order_id: parsed.data.orderId,
      p_delivery_id: job.delivery_id,
      p_actor_id: auth.context.user.id,
      p_generation: job.generation,
      p_email_id: email.emailId,
    });
    let completion = completed as { first_delivery?: boolean } | null;
    if (completeError) {
      // The database may have committed while the response was lost. Reconcile
      // before reporting failure; this keeps a successful email and delivered
      // order from being shown as an undelivered error to the admin.
      const [{ data: currentOrder }, { data: currentDelivery }] = await Promise.all([
        admin.from("orders").select("status").eq("id", parsed.data.orderId).maybeSingle(),
        admin.from("order_deliveries").select("email_status").eq("id", job.delivery_id).eq("order_id", parsed.data.orderId).maybeSingle(),
      ]);
      if (currentOrder?.status === "delivered" && currentDelivery?.email_status === "sent") {
        completion = { first_delivery: job.first_delivery };
      } else {
        throw new Error(manualDelivery ? "The delivery email was sent manually, but the order status could not be finalized. Check the order before confirming again." : "The email provider accepted the message, but the order status could not be finalized. Retry safely; the provider idempotency key prevents a duplicate email.");
      }
    }

    const firstDelivery = Boolean(completion?.first_delivery);
    if (firstDelivery) {
      try {
        const notifyId = await profileIdForEmails(job.customer_email);
        if (notifyId) await notifyUser({
            userId: notifyId,
            title: "Your product is ready",
            body: `Order ${job.order_code} for ${job.product_name} has been delivered. Open My Orders to revisit the download folder.`,
            titleFil: "Handa na ang produkto mo",
            bodyFil: `Naihatid na ang order ${job.order_code} para sa ${job.product_name}. Buksan ang My Orders para balikan ang download folder.`,
            type: "delivery",
            orderId: parsed.data.orderId,
          link: `/account/orders/${parsed.data.orderId}`,
        });
      } catch (notificationError) {
        console.error("[orders] delivery notification failed:", notificationError);
      }
    }

    try {
      await logAudit({
        actorId: auth.context.user.id,
        actorEmail: auth.context.user.email,
        action: firstDelivery ? "order.delivery_sent" : "order.delivery_resent",
        entity: "order",
        entityId: parsed.data.orderId,
        detail: { delivery_id: job.delivery_id, generation: job.generation, attempt: job.attempt, recipient: job.customer_email, manual_delivery: manualDelivery },
      });
    } catch (auditError) {
      console.error("[orders] delivery audit log failed:", auditError);
    }
    refreshOrder(parsed.data.orderId);
    return { ok: true, message: manualDelivery ? `Manual email delivery confirmed for ${job.customer_email}. The order is now marked Delivered.` : `Delivery email sent to ${job.customer_email}. The order is now marked Delivered.` };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Email sending failed.";
    await admin.rpc("fail_order_delivery", {
      p_order_id: parsed.data.orderId,
      p_delivery_id: job.delivery_id,
      p_actor_id: auth.context.user.id,
      p_generation: job.generation,
      p_error: message,
    });
    await logAudit({
      actorId: auth.context.user.id,
      actorEmail: auth.context.user.email,
      action: "order.delivery_send_failed",
      entity: "order",
      entityId: parsed.data.orderId,
      detail: { delivery_id: job.delivery_id, generation: job.generation, attempt: job.attempt },
    });
    refreshOrder(parsed.data.orderId);
    const deliveryState = job.first_delivery
      ? "Delivery information is saved, but the order remains payment-approved and is not marked delivered."
      : "The prior delivered files remain available to the customer; the updated delivery email can be retried safely.";
    return { ok: false, message: `${message} ${deliveryState}` };
  }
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
