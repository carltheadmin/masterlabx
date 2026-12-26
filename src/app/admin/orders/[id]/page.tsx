import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, History, Mail, User } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getReceiptSignedUrl, PAYMENT_LABELS } from "@/lib/orders";
import { signedUrl } from "@/lib/uploads";
import { StatusBadge } from "@/components/account/order-card";
import { ApproveRejectControls, DeliveryComposer } from "@/components/admin/order-review";
import type { OrderDelivery } from "@/lib/types";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Order · Admin" };

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ verified?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();

  // The order row is read on its own. Embedding receipts is ambiguous (the two
  // tables reference each other) and an optional product row should never be
  // able to hide an order, so both are fetched deliberately.
  const [{ data: order, error: orderError }, { data: events }, { data: deliveryRow }] = await Promise.all([
    admin.from("orders").select("*").eq("id", id).maybeSingle(),
    admin.from("order_events").select("id,event,actor_role,detail,created_at").eq("order_id", id).order("created_at", { ascending: true }),
    admin.from("order_deliveries").select("id,order_id,message,drive_folder_url,additional_links,email_status,sent_at,last_error").eq("order_id", id).maybeSingle(),
  ]);

  // Distinguish "this order does not exist" from "the query failed". A failed
  // query used to render the generic 404, which hid the real cause.
  if (orderError) {
    console.error("[admin/orders] detail query failed:", orderError.message);
    return (
      <div className="card p-6">
        <h1 className="text-[18px] text-paper">This order could not be loaded</h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          Reload the page. If it keeps happening, check the server log for this message:
          <code className="mx-1 break-all rounded bg-ink-2 px-1.5 py-0.5 text-[11px] text-orange-light">{orderError.message}</code>
        </p>
        <Link href="/admin/orders" className="btn btn-secondary btn-sm mt-4">
          <ArrowLeft size={12} /> All orders
        </Link>
      </div>
    );
  }
  if (!order) notFound();

  const [{ data: receiptsRaw }, { data: profileRow }, { data: productRow }] = await Promise.all([
    admin.from("receipts").select("*").eq("order_id", id).order("created_at", { ascending: false }),
    order.user_id
      ? admin.from("profiles").select("full_name,email,country").eq("id", order.user_id).maybeSingle()
      : Promise.resolve({ data: null }),
    order.product_id
      ? admin
          .from("products")
          .select("name,slug,banner_path,skill_file_path")
          .eq("id", order.product_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  order.receipts = receiptsRaw ?? [];
  order.profiles = profileRow ?? null;
  order.products = productRow ?? null;

  const receipts = ((order.receipts ?? []) as { id: string; file_name: string; mime_type: string; amount: number; currency: string; reference_id: string; paid_on: string; status: string; admin_note: string | null; created_at: string; file_path: string }[]).sort(
    (a, b) => (a.created_at < b.created_at ? 1 : -1)
  );
  const currentReceipt = receipts.find((receipt) => receipt.id === order.current_receipt_id) ?? receipts[0] ?? null;
  const delivery = (deliveryRow as OrderDelivery | null) ?? null;
  const receiptUrls = await Promise.all(receipts.map(async (receipt) => ({ id: receipt.id, url: await getReceiptSignedUrl(receipt.id, { userId: "", isAdmin: true }) })));
  const product = order.products as { skill_file_path: string | null } | null;
  const profile = order.profiles as { full_name: string; email: string; country: string } | null;

  const privateFiles = await Promise.all(
    [
      { label: "Claude Skill", path: product?.skill_file_path },
    ].map(async (file) => ({ ...file, url: file.path ? await signedUrl("product-files", file.path, 900) : null }))
  );

  // Any order that has not been decided yet can be reviewed. A decline then
  // re-upload lands back in `receipt_submitted`; free products have no receipt
  // but still need an admin to approve and deliver them by hand.
  const canReview = !["verified", "delivered", "cancelled"].includes(order.status);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const trackingUrl = order.tracking_token
    ? `${siteUrl}/order/${order.order_code}?t=${encodeURIComponent(order.tracking_token)}`
    : null;

  return (
    <div>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] text-faint hover:text-paper">
        <ArrowLeft size={12} /> All orders
      </Link>
      <AdminPageHeader
        title={order.order_code}
        description={`${order.product_name} · ${formatDateTime(order.created_at, locale)}`}
        action={<StatusBadge status={order.status} locale={locale} />}
      />

      {query.verified === "1" && (
        <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-300">
          Payment verified. Now send the files through Gmail and confirm delivery below.
        </p>
      )}
      {query.error === "not_reviewable" && (
        <p className="mb-3 rounded-lg border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-3 py-2 text-[12px] text-amber-300">
          That order is not waiting for receipt review.
        </p>
      )}

      <div className="grid-stack gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-[13.5px] text-paper">Customer & delivery</h2>
            <dl className="mt-3 grid-stack gap-3 text-[12px] sm:grid-cols-2">
              <div>
                <dt className="text-faint">Full name</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-paper">
                  <User size={12} className="text-orange-bright" /> {order.customer_name || profile?.full_name || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-faint">Gmail {order.user_id ? "(account)" : "(guest checkout)"}</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 break-all font-semibold text-paper">
                  <Mail size={12} className="text-orange-bright" /> {order.customer_email || profile?.email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-faint">Payment method</dt>
                <dd className="mt-0.5 text-paper">{PAYMENT_LABELS[order.payment_method] ?? order.payment_method}</dd>
              </div>
              <div>
                <dt className="text-faint">Reference ID</dt>
                <dd className="mt-0.5 break-all text-paper">{order.reference_id || "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Expected amount</dt>
                <dd className="mt-0.5 text-paper">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</dd>
              </div>
              <div>
                <dt className="text-faint">Receipt amount</dt>
                <dd className={`mt-0.5 ${order.amount_paid !== null && Number(order.amount_paid) < Number(order.amount_expected) ? "text-amber-300" : "text-paper"}`}>
                  {order.amount_paid !== null ? formatMoney(order.amount_paid, order.currency as "PHP" | "USD") : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-faint">Date paid</dt>
                <dd className="mt-0.5 text-paper">{order.paid_on || "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Submitted</dt>
                <dd className="mt-0.5 text-paper">{formatDateTime(order.created_at, locale)}</dd>
              </div>
              <div>
                <dt className="text-faint">Verified</dt>
                <dd className="mt-0.5 text-paper">{order.verified_at ? formatDateTime(order.verified_at, locale) : "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Delivered</dt>
                <dd className="mt-0.5 text-paper">{order.delivered_at ? formatDateTime(order.delivered_at, locale) : "—"}</dd>
              </div>
              {order.user_id && (
                <div>
                  <dt className="text-faint">Country</dt>
                  <dd className="mt-0.5 text-paper">{profile?.country || "—"}</dd>
                </div>
              )}
            </dl>

            {order.admin_message && (
              <div className="mt-3 rounded-lg border border-[rgba(52,211,153,0.25)] bg-[rgba(16,185,129,0.06)] px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300/80">Message sent to customer</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-[11.5px] leading-relaxed text-emerald-300/90">{order.admin_message}</p>
              </div>
            )}
            {order.rejection_reason && (
              <div className="mt-3 rounded-lg border border-[rgba(248,113,113,0.25)] bg-[rgba(239,68,68,0.05)] px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-red-300/80">Decline reason shown to customer</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-[11.5px] leading-relaxed text-red-300/90">{order.rejection_reason}</p>
              </div>
            )}

            <div className="mt-3 rounded-lg border border-line bg-ink-2 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-faint">Customer tracking link</p>
              <p className="mt-1 break-all font-mono text-[10.5px] leading-relaxed text-orange-light/90">
                {trackingUrl ?? "—"}
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
                Private: it needs the order code and the order&apos;s tracking token. Only share it with this customer.
              </p>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-[13.5px] text-paper">Private product files</h2>
            <p className="mt-0.5 text-[11px] text-faint">Signed links expire in 15 minutes and are never shown to customers.</p>
            <div className="mt-3 space-y-2">
              {privateFiles.map((file) => (
                <div key={file.label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2">
                  <span className="text-[12px] text-paper">{file.label}</span>
                  {file.url ? (
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <Download size={12} /> Download
                    </a>
                  ) : (
                    <span className="text-[11px] text-faint">Not uploaded</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[13.5px] text-paper">
              <FileText size={14} className="text-orange-bright" /> Receipt history ({receipts.length})
            </h2>
            {receipts.length === 0 ? (
              <p className="mt-2 text-[12px] text-muted">No receipt submitted yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {receipts.map((receipt) => {
                  const url = receiptUrls.find((item) => item.id === receipt.id)?.url;
                  return (
                    <div key={receipt.id} className="rounded-xl border border-line bg-ink-2 px-3.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12px] font-semibold text-paper">{receipt.file_name || "receipt"}</p>
                        <span className={`badge ${receipt.status === "approved" ? "badge-success" : receipt.status === "rejected" ? "badge-danger" : "badge-warn"}`}>
                          {receipt.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-faint">
                        {formatMoney(receipt.amount, receipt.currency as "PHP" | "USD")} · ref {receipt.reference_id || "—"} · paid {receipt.paid_on} · submitted {formatDateTime(receipt.created_at, locale)}
                      </p>
                      {receipt.admin_note && <p className="mt-1 text-[11px] text-red-300/80">Note: {receipt.admin_note}</p>}
                      {url && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {/^image\//.test(receipt.mime_type) ? (
                            <a href={url} target="_blank" rel="noopener noreferrer" title="Open full size">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`Receipt ${receipt.file_name}`}
                                className="h-24 w-36 rounded-lg border border-line object-cover"
                              />
                            </a>
                          ) : null}
                          <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                            <FileText size={12} /> {/^image\//.test(receipt.mime_type) ? "Open full size" : "Open file"} (5 min link)
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[13.5px] text-paper">
              <History size={14} className="text-orange-bright" /> Order events
            </h2>
            <ol className="mt-3 space-y-2">
              {(events ?? []).map((event) => (
                <li key={event.id} className="flex items-start justify-between gap-3 border-b border-line/60 pb-2 text-[11.5px] last:border-0">
                  <div>
                    <p className="font-semibold text-paper">{String(event.event).replaceAll("_", " ")}</p>
                    <p className="text-[10.5px] text-faint">{event.actor_role}</p>
                  </div>
                  <span className="whitespace-nowrap text-[10.5px] text-faint">{formatDateTime(event.created_at, locale)}</span>
                </li>
              ))}
              {(events ?? []).length === 0 && <li className="text-[12px] text-faint">No events recorded.</li>}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-4">
            <h2 className="text-[13.5px] text-paper">Payment review</h2>
            <div className="mt-3">
              <ApproveRejectControls
                orderId={order.id}
                receiptId={currentReceipt?.id ?? null}
                canReview={canReview}
                trackingUrl={trackingUrl}
              />
            </div>
          </section>
          <section className="card p-4">
            <h2 className="text-[13.5px] text-paper">Digital delivery</h2>
            <div className="mt-3">
              <DeliveryComposer
                orderId={order.id}
                requestKey={randomUUID()}
                status={order.status}
                delivery={delivery}
                customerEmail={order.customer_email || profile?.email || ""}
                productName={order.product_name}
              />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
