import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { getAuthContext, clientFingerprint, consumeRateLimit, logAudit } from "@/lib/auth";
import { createSupabaseAdminClient, supabaseAdminConfigured } from "@/lib/supabase/admin";
import { receiptMetaSchema, fieldErrors } from "@/lib/validation";
import { addOrderEvent, notifyUser, trackingTokenMatches } from "@/lib/orders";
import { sniffFileType, safeReceiptExtension } from "@/lib/uploads";

export const runtime = "nodejs";

const ALLOWED = new Set(["image/jpeg", "image/png", "application/pdf"]);
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!supabaseAdminConfigured()) {
    return NextResponse.json({ error: "Receipt uploads are temporarily unavailable. Please try again shortly." }, { status: 503 });
  }

  const auth = await getAuthContext();

  const identity = await clientFingerprint("receipt");
  if (!(await consumeRateLimit("receipt", 8, 3600, identity))) {
    return NextResponse.json({ error: "Too many upload attempts. Please wait before trying again." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload could not be read." }, { status: 400 });
  }

  const parsed = receiptMetaSchema.safeParse({
    orderId: formData.get("orderId"),
    amount: formData.get("amount"),
    currency: formData.get("currency") ?? "PHP",
    referenceId: formData.get("referenceId") ?? "",
    paidOn: formData.get("paidOn"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: Object.values(fieldErrors(parsed.error))[0] ?? "Check the receipt details." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a receipt file (JPG, PNG, or PDF)." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Receipts must be between 1 byte and 10 MB." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG, or PDF receipts are accepted." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,user_id,status,order_code,payment_method,product_name,currency,tracking_token")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  // Resubmission is allowed from the account (owner) or from the private
  // tracking link (guest). Both prove the caller holds the order.
  const suppliedToken = String(formData.get("token") ?? "").trim();
  const isOwner = Boolean(auth && order?.user_id === auth.user.id);
  const holdsToken = Boolean(order && trackingTokenMatches(order.tracking_token as string | null, suppliedToken));
  if (!order || (!isOwner && !holdsToken)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (!["pending", "rejected"].includes(order.status)) {
    return NextResponse.json({ error: "This order is not accepting a receipt right now." }, { status: 409 });
  }

  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const sniffed = sniffFileType(bytes);
  const permittedSignatures = new Set(["image/jpeg", "image/png", "application/pdf"]);
  if (!sniffed || !permittedSignatures.has(sniffed)) {
    return NextResponse.json({ error: "That file does not look like a valid JPG, PNG, or PDF receipt." }, { status: 400 });
  }

  const ext = safeReceiptExtension(file.name, sniffed);
  const path = `${order.user_id ?? "guest"}/${order.id}/${randomUUID()}.${ext}`;

  const { error: uploadError } = await admin.storage.from("receipts").upload(path, file, {
    contentType: sniffed,
    upsert: false,
    cacheControl: "private, max-age=0",
  });
  if (uploadError) {
    return NextResponse.json({ error: "The receipt could not be uploaded. Please try again." }, { status: 500 });
  }

  const { data: receipt, error: insertError } = await admin
    .from("receipts")
    .insert({
      order_id: order.id,
      user_id: order.user_id ?? null,
      file_path: path,
      file_name: file.name.slice(0, 180),
      mime_type: sniffed,
      size_bytes: file.size,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      reference_id: parsed.data.referenceId,
      paid_on: parsed.data.paidOn,
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !receipt) {
    await admin.storage.from("receipts").remove([path]);
    return NextResponse.json({ error: "The receipt record could not be saved." }, { status: 500 });
  }

  // Supersede the previous receipts first: the new one is already `pending`, so
  // running this after the insert would immediately mark the fresh receipt as
  // superseded and the admin would review a receipt the customer cannot see.
  await admin
    .from("receipts")
    .update({ status: "superseded" })
    .eq("order_id", order.id)
    .eq("status", "pending")
    .neq("id", receipt.id);

  await admin
    .from("orders")
    .update({
      status: "receipt_submitted",
      current_receipt_id: receipt.id,
      amount_paid: parsed.data.amount,
      reference_id: parsed.data.referenceId,
      paid_on: parsed.data.paidOn,
      receipt_path: path,
      rejection_reason: null,
      declined_at: null,
      admin_message: null,
    })
    .eq("id", order.id);

  await addOrderEvent({
    orderId: order.id,
    actorId: auth?.user.id ?? null,
    actorRole: "customer",
    event: "receipt_submitted",
    detail: { receipt_id: receipt.id, amount: parsed.data.amount, currency: parsed.data.currency },
  });

  if (order.user_id) await notifyUser({
    userId: order.user_id,
    title: "Receipt submitted",
    body: `We received your receipt for ${order.order_code}. The admin reviews payments manually.`,
    titleFil: "Naisumite ang resibo",
    bodyFil: `Natanggap namin ang resibo mo para sa ${order.order_code}. Manu-manong sinusuri ng admin ang mga bayad.`,
    type: "receipt",
    orderId: order.id,
    link: `/account/orders/${order.id}`,
  });

  await logAudit({
    actorId: auth?.user.id ?? null,
    actorEmail: auth?.user.email ?? "guest",
    action: "order.receipt_submitted",
    entity: "order",
    entityId: order.id,
    detail: { receipt_id: receipt.id, size: file.size },
  });

  return NextResponse.json({
    ok: true,
    message: "Receipt submitted. Our admin reviews payments manually — you will see the result in this order.",
  });
}
