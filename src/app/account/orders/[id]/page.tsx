import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, FileText, Mail, ReceiptText, XCircle } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getOrderForUser } from "@/lib/data";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getReceiptSignedUrl, PAYMENT_LABELS } from "@/lib/orders";
import { StatusBadge } from "@/components/account/order-card";
import { ReceiptResubmit } from "@/components/account/receipt-resubmit";
import { OrderDeliveryDetails } from "@/components/account/order-delivery-details";
import { ProductBanner } from "@/components/site/product-card";

export const metadata = { title: "Order Details" };

const timeline = [
  { key: "placed", labelEn: "Order placed", labelFil: "Na-place ang order" },
  { key: "receipt_submitted", labelEn: "Receipt submitted", labelFil: "Naisumite ang resibo" },
  { key: "reviewed", labelEn: "Payment reviewed by admin", labelFil: "Sinuri ng admin ang bayad" },
  { key: "delivered", labelEn: "Delivered to Gmail", labelFil: "Naihatid sa Gmail" },
];

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const order = await getOrderForUser(id, auth.user.id, auth.emailVerified ? auth.user.email : null);
  if (!order) notFound();

  const receiptsWithUrls = await Promise.all(
    (order.receipts ?? []).map(async (receipt) => ({
      ...receipt,
      // Owned by order (not by receipt.user_id), because a guest order can be
      // claimed by an account after the receipt was uploaded.
      url: await getReceiptSignedUrl(receipt.id, { orderId: order.id, userId: auth.user.id, isAdmin: false }),
    }))
  );

  const reached = {
    placed: true,
    receipt_submitted: ["receipt_submitted", "verified", "delivered"].includes(order.status) || receiptsWithUrls.length > 0,
    reviewed: ["verified", "delivered"].includes(order.status),
    delivered: order.status === "delivered",
  } as Record<string, boolean>;

  const canResubmit = ["pending", "rejected"].includes(order.status);

  return (
    <div className="space-y-6">
      <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-[12px] text-faint hover:text-paper">
        <ArrowLeft size={13} /> {t(locale, "account.orders")}
      </Link>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 bg-elevated px-5 py-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">{t(locale, "common.orderId")}</p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-[17px] font-bold text-paper">{order.order_code}</p>
          </div>
          <StatusBadge status={order.status} locale={locale} />
        </div>

        <div className="grid-stack gap-6 p-5 lg:grid-cols-[1fr_300px]">
          <div>
            <div className="flex items-center gap-3">
              <div className="relative h-[70px] w-[104px] shrink-0 overflow-hidden rounded-xl border border-line bg-elevated sm:h-[86px] sm:w-[128px]">
                {order.products?.banner_path ? <ProductBanner path={order.products.banner_path} alt={order.product_name || order.products.name || ""} /> : <div className="flex h-full items-center justify-center text-[9px] font-bold uppercase tracking-[0.1em] text-orange-light">FlowSkill</div>}
              </div>
              <div className="min-w-0">
                <h1 className="text-[18px] leading-snug text-paper">{order.product_name || order.products?.name}</h1>
                <p className="mt-1 text-[11.5px] text-faint">{locale === "fil" ? "Nag-order noong" : "Purchased"} {formatDateTime(order.created_at, locale)}</p>
                <p className="mt-1 text-[10.5px] text-muted">{locale === "fil" ? "Bayad" : "Payment"}: {["verified", "delivered"].includes(order.status) ? (locale === "fil" ? "Na-verify" : "Verified") : order.status === "rejected" ? (locale === "fil" ? "Tinanggihan" : "Declined") : (locale === "fil" ? "Pending" : "Pending")} · {locale === "fil" ? "Delivery" : "Delivery"}: {order.delivery ? (locale === "fil" ? "Naihatid" : "Delivered") : (locale === "fil" ? "Pending" : "Pending")}</p>
              </div>
            </div>

            <dl className="mt-5 grid-stack gap-3 text-[12.5px] sm:grid-cols-2">
              <div>
                <dt className="text-faint">{t(locale, "checkout.method")}</dt>
                <dd className="mt-0.5 font-semibold text-paper">{PAYMENT_LABELS[order.payment_method] ?? order.payment_method}</dd>
              </div>
              <div>
                <dt className="text-faint">{locale === "fil" ? "Halagang inaasahan" : "Expected amount"}</dt>
                <dd className="mt-0.5 font-semibold text-paper">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</dd>
              </div>
              <div>
                <dt className="text-faint">{locale === "fil" ? "Rehistradong email" : "Registered email"}</dt>
                <dd className="mt-0.5 break-all font-semibold text-paper">{order.customer_email}</dd>
              </div>
              <div>
                <dt className="text-faint">{t(locale, "account.delivery")}</dt>
                <dd className="mt-0.5 font-semibold text-paper">
                  {order.status === "delivered" && order.delivered_at ? formatDateTime(order.delivered_at, locale) : locale === "fil" ? "Nakabinbin" : "Pending"}
                </dd>
              </div>
            </dl>

            {order.status === "rejected" && order.rejection_reason && (
              <div className="mt-4 rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-red-300">
                  <XCircle size={13} /> {t(locale, "order.rejectionReason")}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-red-300/90">{order.rejection_reason}</p>
              </div>
            )}

            {order.delivery ? (
              <OrderDeliveryDetails delivery={order.delivery} locale={locale} />
            ) : order.status === "delivered" ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-ink-2 px-4 py-3">
                <Mail size={15} className="mt-0.5 shrink-0 text-orange-light" />
                <div>
                  <p className="text-[12.5px] font-semibold text-paper">{locale === "fil" ? "Naipadala na sa iyong Gmail" : "Sent to your registered Gmail"}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{locale === "fil" ? "Tingnan ang Inbox, Spam, at Promotions." : "Check Inbox, Spam, and Promotions."}</p>
                </div>
              </div>
            ) : null}

            <section className="mt-7">
              <h2 className="text-[14px] text-paper">{t(locale, "order.timeline")}</h2>
              <ol className="mt-3 space-y-3">
                {timeline.map((item) => {
                  const active = reached[item.key];
                  return (
                    <li key={item.key} className="flex items-start gap-2.5">
                      {active ? (
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-orange-bright" />
                      ) : (
                        <Circle size={15} className="mt-0.5 shrink-0 text-[#A8A295]" />
                      )}
                      <span className={`text-[12.5px] ${active ? "text-paper" : "text-faint"}`}>
                        {locale === "fil" ? item.labelFil : item.labelEn}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>

          <aside className="space-y-3">
            <div className="rounded-xl border border-line bg-ink-2 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">
                <ReceiptText size={13} /> {locale === "fil" ? "Susunod na hakbang" : "Next step"}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {order.status === "pending" &&
                  (locale === "fil"
                    ? "Bayaran ang order gamit ang piniling paraan, pagkatapos i-upload ang resibo."
                    : "Pay using the selected method, then upload your receipt.")}
                {order.status === "receipt_submitted" &&
                  (locale === "fil"
                    ? "Manu-manong sinusuri ng admin ang resibo. Walang awtomatikong pag-apruba."
                    : "The admin is reviewing your receipt manually. Nothing is auto-approved.")}
                {order.status === "rejected" &&
                  (locale === "fil"
                    ? "Basahin ang dahilan at magsumite ng tamang resibo sa ibaba."
                    : "Read the reason and submit a corrected receipt below.")}
                {order.status === "verified" &&
                  (locale === "fil"
                    ? "Na-verify ang bayad. Ipinapadala ng admin ang produkto sa Gmail at magkukumpirma ng delivery."
                    : "Payment verified. The admin is sending your product by Gmail and will confirm delivery.")}
                {order.status === "delivered" &&
                  (locale === "fil" ? "Kumpleto na ang order. Tingnan ang Gmail." : "This order is complete. Check your Gmail.")}
              </p>
              <Link href={`/account/orders/${order.id}#receipts`} className="btn btn-secondary btn-sm mt-3 w-full">
                {locale === "fil" ? "Tingnan ang mga resibo" : "View receipts"}
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <section id="receipts" className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] text-paper">{t(locale, "account.receipts")}</h2>
          <span className="text-[11px] text-faint">
            {receiptsWithUrls.length} {locale === "fil" ? "naka-record" : "on record"}
          </span>
        </div>

        {receiptsWithUrls.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-muted">
            {locale === "fil" ? "Wala pang isinumiteng resibo." : "No receipt submitted yet."}
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {receiptsWithUrls.map((receipt) => (
              <div key={receipt.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[12.5px] font-semibold text-paper">
                    {receipt.file_name || "receipt"}
                    <span
                      className={`badge ${
                        receipt.status === "approved" ? "badge-success" : receipt.status === "rejected" ? "badge-danger" : "badge-warn"
                      }`}
                    >
                      {receipt.status}
                    </span>
                  </p>
                  <p className="mt-1 text-[11.5px] text-faint">
                    {formatMoney(receipt.amount, receipt.currency as "PHP" | "USD")} · ref {receipt.reference_id || "—"} · {formatDate(receipt.paid_on, locale)}
                  </p>
                  {receipt.admin_note && <p className="mt-1 text-[11.5px] text-red-300/80">{receipt.admin_note}</p>}
                </div>
                {receipt.url ? (
                  <a href={receipt.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                    <FileText size={13} /> {t(locale, "order.viewReceipt")}
                  </a>
                ) : (
                  <span className="text-[11px] text-faint">{locale === "fil" ? "Hindi available" : "Unavailable"}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {canResubmit && (
          <div className="mt-5 border-t border-line pt-5">
            <ReceiptResubmit orderId={order.id} currency={order.currency as "PHP" | "USD"} locale={locale} />
          </div>
        )}
      </section>
    </div>
  );
}
