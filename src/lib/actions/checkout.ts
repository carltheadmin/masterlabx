"use server";

import { redirect } from "next/navigation";
import { getAuthContext, clientFingerprint, consumeRateLimit, logAudit } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPaymentSettings } from "@/lib/settings";
import { addOrderEvent, notifyUser, expectedAmountFor } from "@/lib/orders";
import type { FormState } from "@/lib/actions/auth";

export async function createOrderAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await getAuthContext();
  if (!auth) return { ok: false, message: "Please log in to place this order." };
  if (!auth.emailVerified) {
    return { ok: false, message: "Verify your email address before ordering. Check your Inbox, Spam, and Promotions." };
  }

  const productId = String(formData.get("productId") ?? "");
  const methodId = String(formData.get("paymentMethod") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(productId)) return { ok: false, message: "That product could not be found." };

  const identity = await clientFingerprint("order");
  if (!(await consumeRateLimit("order", 10, 3600, identity))) {
    return { ok: false, message: "Too many order attempts. Please wait before trying again." };
  }

  const admin = createSupabaseAdminClient();
  const { data: product } = await admin
    .from("products")
    .select("id,slug,name,status,is_free,price_php,price_usd")
    .eq("id", productId)
    .maybeSingle();

  if (!product || product.status !== "published") {
    return { ok: false, message: "This product is not available right now." };
  }

  let method = "free";
  let currency: "PHP" | "USD" = product.price_php !== null ? "PHP" : "USD";

  if (!product.is_free) {
    const payments = await getPaymentSettings();
    const chosen = payments.methods.find((item) => item.id === methodId && item.enabled);
    if (!chosen) return { ok: false, message: "Choose an available payment method." };
    if (!chosen.accountName.trim() || (!chosen.accountNumber.trim() && !chosen.qrPath.trim())) {
      return { ok: false, message: "That payment method is not ready yet. Please contact support." };
    }
    method = chosen.id;
    currency = chosen.region === "PH" ? "PHP" : "USD";
  }

  const expected = expectedAmountFor(product, currency);
  if (!product.is_free && expected <= 0) {
    return { ok: false, message: "This product does not have a valid price yet. Please contact support." };
  }

  const { data: existing } = await admin
    .from("orders")
    .select("id,status")
    .eq("user_id", auth.user.id)
    .eq("product_id", product.id)
    .in("status", ["pending", "receipt_submitted", "rejected", "verified", "delivered"])
    .limit(1)
    .maybeSingle();

  if (existing) {
    return { ok: false, message: "You already have an active order for this product. Open My Orders to continue.", };
  }

  const { data: order, error } = await admin
    .from("orders")
    .insert({
      user_id: auth.user.id,
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      payment_method: method,
      amount_expected: expected,
      amount_paid: null,
      currency,
      price_php: product.price_php,
      price_usd: product.price_usd,
      status: "pending",
      customer_email: auth.user.email,
    })
    .select("id")
    .single();

  if (error || !order) {
    return { ok: false, message: "The order could not be created. Please try again." };
  }

  await addOrderEvent({
    orderId: order.id,
    actorId: auth.user.id,
    actorRole: "customer",
    event: "order_created",
    detail: { product_id: product.id, payment_method: method, expected },
  });

  await notifyUser({
    userId: auth.user.id,
    title: "Order created",
    body: `Your order for ${product.name} was created. Complete the payment and submit your receipt.`,
    titleFil: "Nagawa ang order",
    bodyFil: `Nagawa ang order mo para sa ${product.name}. Kumpletuhin ang bayad at isumite ang resibo.`,
    type: "order",
    orderId: order.id,
    link: `/account/orders/${order.id}`,
  });

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "order.created",
    entity: "order",
    entityId: order.id,
    detail: { product_id: product.id, payment_method: method },
  });

  redirect(`/account/orders/${order.id}`);
}
