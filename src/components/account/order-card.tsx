import Link from "next/link";
import { ArrowRight, FileText, Mail, PackageCheck, ReceiptText } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Order } from "@/lib/types";
import { formatDate, formatDateTime, formatMoney, orderStatusTone } from "@/lib/format";
import { ProductBanner } from "@/components/site/product-card";
import { OrderDeliveryDetails } from "@/components/account/order-delivery-details";

export function StatusBadge({ status, locale }: { status: string; locale: Locale }) {
  const tone = orderStatusTone(status);
  // Unknown statuses fall back to the raw value instead of leaking an i18n key
  // such as "order.status.foo" into the UI.
  const key = `order.status.${status}`;
  const translated = t(locale, key as Parameters<typeof t>[1]);
  const label = translated === key ? status.replaceAll("_", " ") : translated;
  const map = { warn: "badge-warn", danger: "badge-danger", info: "badge-info", success: "badge-success", neutral: "badge-neutral" } as const;
  return <span className={`badge ${map[tone]}`}>{label}</span>;
}

export function OrderCard({ order, locale }: { order: Order; locale: Locale }) {
  const latestReceipt = order.receipts?.[0];
  const paymentLabel = order.status === "verified" || order.status === "delivered"
    ? (locale === "fil" ? "Na-verify" : "Verified")
    : order.status === "rejected"
      ? (locale === "fil" ? "Tinanggihan" : "Declined")
      : (locale === "fil" ? "Pending" : "Pending");
  const deliveryLabel = order.delivery?.sent_at
    ? (locale === "fil" ? "Naihatid" : "Delivered")
    : (locale === "fil" ? "Hindi pa naipapadala" : "Not delivered yet");
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 bg-white/[0.02] px-5 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-[-0.01em] text-paper">{order.order_code}</span>
          <span className="text-[11px] text-faint">{formatDate(order.created_at, locale)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="badge badge-neutral">{locale === "fil" ? "Bayad" : "Payment"}: {paymentLabel}</span>
          <span className={order.delivery?.sent_at ? "badge badge-success" : "badge badge-warn"}>
            {locale === "fil" ? "Delivery" : "Delivery"}: {deliveryLabel}
          </span>
        </div>
      </div>

      <div className="grid-stack gap-4 p-4 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:gap-5 sm:p-5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-elevated sm:w-[100px]">
          {order.products?.banner_path ? (
            <ProductBanner path={order.products.banner_path} alt={order.product_name || order.products.name || ""} className="!transition-none" />
          ) : (
            <div className="flex h-full items-center justify-center text-[9px] font-bold uppercase tracking-[0.1em] text-orange-light">FlowSkill</div>
          )}
        </div>
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint">{t(locale, "common.product")}</p>
          <p className="break-token mt-1 text-[15.5px] font-semibold tracking-[-0.02em] text-paper">{order.product_name || order.products?.name || "—"}</p>
          <div className="mt-3 grid-stack gap-2 text-[12.5px] text-muted sm:grid-cols-2">
            <p>
              <span className="text-faint">{t(locale, "common.amount")}:</span>{" "}
              <strong className="font-semibold text-paper">{formatMoney(order.amount_expected ?? order.amount_paid, order.currency as "PHP" | "USD")}</strong>
            </p>
            <p>
              <span className="text-faint">{locale === "fil" ? "Paraan" : "Method"}:</span>{" "}
              <span className="uppercase">{order.payment_method}</span>
            </p>
            {order.verified_at && (
              <p>
                <span className="text-faint">{locale === "fil" ? "Na-verify" : "Verified"}:</span> {formatDate(order.verified_at, locale)}
              </p>
            )}
            {order.delivered_at && (
              <p>
                <span className="text-faint">{locale === "fil" ? "Naihatid" : "Delivered"}:</span> {formatDateTime(order.delivered_at, locale)}
              </p>
            )}
          </div>

          {order.status === "rejected" && order.rejection_reason && (
            <div className="mt-3 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] px-3 py-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-red-300">{t(locale, "order.rejectionReason")}</p>
              <p className="break-token mt-1 text-[12.5px] leading-relaxed text-red-300/90">{order.rejection_reason}</p>
            </div>
          )}

          {order.status === "delivered" && (order.delivery ? (
            <OrderDeliveryDetails delivery={order.delivery} locale={locale} />
          ) : (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2.5">
              <Mail size={14} className="mt-0.5 shrink-0 text-orange-light" />
              <p className="text-[12px] leading-relaxed text-muted">{t(locale, "order.deliveryInstruction")}</p>
            </div>
          ))}

          {latestReceipt && (
            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-faint">
              <ReceiptText size={13} /> {locale === "fil" ? "Huling resibo" : "Latest receipt"}: {formatDate(latestReceipt.created_at, locale)} ·{" "}
              <span className={latestReceipt.status === "rejected" ? "text-red-300" : latestReceipt.status === "approved" ? "text-emerald-300" : "text-amber-300"}>
                {latestReceipt.status}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          {order.status === "delivered" && order.product_id && (
            <Link href="/account/products" className="btn btn-primary btn-sm">
              <PackageCheck size={14} /> {locale === "fil" ? "Tingnan ang produkto" : "View product"}
            </Link>
          )}
          <Link href={`/account/orders/${order.id}`} className="btn btn-secondary btn-sm">
            <FileText size={14} /> {locale === "fil" ? "Detalye at resibo" : "Details & receipts"} <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}
