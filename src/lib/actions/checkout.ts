"use server";

import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAuthContext, clientFingerprint, consumeRateLimit, logAudit } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPaymentSettings } from "@/lib/settings";
import { addOrderEvent, expectedAmountFor, newTrackingToken, notifyUser } from "@/lib/orders";
import { newOrderSchema, fieldErrors } from "@/lib/validation";
import { sniffFileType, safeReceiptExtension } from "@/lib/uploads";
import type { FormState } from "@/lib/actions/auth";

const RECEIPT_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

/**
 * Creates an order from the public checkout page.
 *
 * The customer does not need an account: their name, Gmail and receipt are the
 * order. If the same browser happens to be signed in we link the order to the
 * profile so it also shows up in /account, but the tracking token is the only
 * thing that can open it afterwards.
 *
 * Nothing here approves a payment. The order waits in `pending` until an admin
 * reviews the receipt by hand.
 */
export async function placeOrderAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const parsed = newOrderSchema.safeParse({
    productId: formData.get("productId"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    paymentMethod: formData.get("paymentMethod"),
    amount: formData.get("amount"),
    referenceId: formData.get("referenceId") ?? "",
    paidOn: formData.get("paidOn"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const identity = await clientFingerprint("order");
  if (!(await consumeRateLimit("order", 10, 3600, identity))) {
    return { ok: false, message: "Too many order attempts. Please wait before trying again." };
  }

  const admin = createSupabaseAdminClient();
  const { data: product } = await admin
    .from("products")
    .select("id,slug,name,status,is_free,price_php,price_usd")
    .eq("id", parsed.data.productId)
    .maybeSingle();
  if (!product || product.status !== "published") {
    return { ok: false, message: "This product is not available right now." };
  }

  const auth = await getAuthContext();
  const verifiedAccountEmail = auth?.emailVerified ? auth.user.email.trim().toLowerCase() : "";
  const purchaseEmail = verifiedAccountEmail || parsed.data.email;
  const identityQueries = [
    ...(auth ? [admin.from("orders").select("id,order_code").eq("product_id", product.id).eq("user_id", auth.user.id).in("status", ["verified", "delivered"]).limit(1)] : []),
    ...(verifiedAccountEmail ? [
      admin.from("orders").select("id,order_code").eq("product_id", product.id).ilike("account_email", verifiedAccountEmail).in("status", ["verified", "delivered"]).limit(1),
      admin.from("orders").select("id,order_code").eq("product_id", product.id).ilike("customer_email", verifiedAccountEmail).in("status", ["verified", "delivered"]).limit(1),
    ] : []),
    ...(!verifiedAccountEmail ? [admin.from("orders").select("id,order_code").eq("product_id", product.id).ilike("customer_email", purchaseEmail).in("status", ["verified", "delivered"]).limit(1)] : []),
  ];
  const completedPurchases = await Promise.all(identityQueries);
  if (completedPurchases.some((result) => result.error)) {
    return { ok: false, message: "We could not verify purchase history right now. Please try again in a moment." };
  }
  const priorPurchase = completedPurchases.map((result) => result.data?.[0]).find(Boolean);
  if (priorPurchase) {
    return { ok: false, message: "You have already purchased this Claude Skill. Open My Orders to access your files." };
  }

  let method = "free";
  let currency: "PHP" | "USD" = product.price_php !== null ? "PHP" : "USD";
  if (!product.is_free) {
    const payments = await getPaymentSettings();
    const chosen = payments.methods.find((item) => item.id === parsed.data.paymentMethod && item.enabled);
    if (!chosen) return { ok: false, message: "Choose an available payment method." };
    if (!chosen.accountName.trim() || (!chosen.accountNumber.trim() && !chosen.qrPath.trim())) {
      return { ok: false, message: "That payment method is not ready yet. Please contact support." };
    }
    method = chosen.id;
    currency = chosen.region === "PH" ? "PHP" : "USD";
  }

  if (!product.is_free && !parsed.data.paidOn) {
    return { ok: false, message: "Choose the date you paid.", errors: { paidOn: "Choose the date you paid" } };
  }
  const paidOn = parsed.data.paidOn ?? new Date().toISOString().slice(0, 10);

  const expected = expectedAmountFor(product, currency);
  if (!product.is_free && expected <= 0) {
    return { ok: false, message: "This product does not have a valid price yet. Please contact support." };
  }

  // Receipt is required for anything that is not free.
  let receiptFile: File | null = null;
  let receiptBytes: Uint8Array | null = null;
  let receiptMime: string | null = null;
  if (!product.is_free) {
    const file = formData.get("receipt");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "Upload your payment receipt or screenshot.", errors: { receipt: "Upload your payment receipt." } };
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      return { ok: false, message: "Receipts must be 10 MB or smaller.", errors: { receipt: "Receipts must be 10 MB or smaller." } };
    }
    receiptBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const sniffed = sniffFileType(receiptBytes);
    if (!sniffed || !RECEIPT_TYPES.has(sniffed)) {
      return { ok: false, message: "That file does not look like a valid JPG, PNG, or PDF receipt.", errors: { receipt: "Use a JPG, PNG, or PDF receipt." } };
    }
    receiptFile = file;
    receiptMime = sniffed;
  }

  const trackingToken = newTrackingToken();
  // Only a verified auth address is used as the durable purchase identity.
  const accountEmail = verifiedAccountEmail;
  const deliveryEmail = parsed.data.email;

  const { data: inserted, error } = await admin
    .from("orders")
    .insert({
      user_id: auth?.user.id ?? null,
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      payment_method: method,
      amount_expected: expected,
      amount_paid: product.is_free ? 0 : parsed.data.amount,
      currency,
      price_php: product.price_php,
      price_usd: product.price_usd,
      // Both free and paid orders queue for a manual decision; nothing auto-approves.
      status: "receipt_submitted",
      customer_name: parsed.data.fullName,
      customer_email: deliveryEmail,
      account_email: accountEmail || null,
      reference_id: parsed.data.referenceId || null,
      paid_on: paidOn,
      tracking_token: trackingToken,
    })
    .select("*")
    .single();

  if (error || !inserted) {
    return { ok: false, message: "The order could not be created. Please try again." };
  }
  // Read the reference back from the row: the database assigns it with a
  // trigger, so it is not part of the insert payload.
  const order = { id: (inserted as { id: string }).id, order_code: (inserted as { order_code: string }).order_code };

  if (receiptFile && receiptMime) {
    const ext = safeReceiptExtension(receiptFile.name, receiptMime);
    const path = `${order.id}/${randomUUID()}.${ext}`;
    const { error: uploadError } = await admin.storage.from("receipts").upload(path, receiptFile, {
      contentType: receiptMime,
      upsert: false,
      cacheControl: "private, max-age=0",
    });
    if (uploadError) {
      // Never keep a half-finished order the admin would have to chase.
      await admin.from("orders").delete().eq("id", order.id);
      return { ok: false, message: "The receipt could not be uploaded. Please try again." };
    }
    const { data: receipt } = await admin
      .from("receipts")
      .insert({
        order_id: order.id,
        user_id: auth?.user.id ?? null,
        file_path: path,
        file_name: receiptFile.name.slice(0, 180),
        mime_type: receiptMime,
        size_bytes: receiptFile.size,
        amount: parsed.data.amount ?? 0,
        currency,
        reference_id: parsed.data.referenceId || "",
        paid_on: paidOn,
        status: "pending",
      })
      .select("id")
      .single();
    if (receipt) {
      await admin
        .from("orders")
        .update({ current_receipt_id: receipt.id, receipt_path: path })
        .eq("id", order.id);
    }
  }

  await addOrderEvent({
    orderId: order.id,
    actorId: auth?.user.id ?? null,
    actorRole: "customer",
    event: "order_placed",
    detail: { product_id: product.id, payment_method: method, expected, guest: !auth },
  });

  if (auth) {
    await notifyUser({
      userId: auth.user.id,
      title: "Order placed",
      body: `We received order ${order.order_code} for ${product.name}. An admin reviews your receipt manually.`,
      titleFil: "Nagawa ang order",
      bodyFil: `Natanggap namin ang order ${order.order_code} para sa ${product.name}. Manu-manong sinusuri ng admin ang resibo mo.`,
      type: "order",
      orderId: order.id,
      link: `/order/${order.order_code}?t=${encodeURIComponent(trackingToken)}`,
    });
  }

  await logAudit({
    actorId: auth?.user.id ?? null,
    actorEmail: parsed.data.email,
    action: "order.placed",
    entity: "order",
    entityId: order.id,
    detail: { product_id: product.id, payment_method: method, guest: !auth },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/verification");

  redirect(`/order/${order.order_code}?t=${encodeURIComponent(trackingToken)}&new=1`);
}
