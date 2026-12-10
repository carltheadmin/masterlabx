import Link from "next/link";
import { ArrowRight, FileText, Mail, PackageCheck, ReceiptText } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Order } from "@/lib/types";
import { formatDate, formatDateTime, formatMoney, orderStatusTone } from "@/lib/format";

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
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-5 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-[-0.01em] text-white">{order.order_code}</span>
          <span className="text-[11px] text-faint">{formatDate(order.created_at, locale)}</span>
        </div>
        <StatusBadge status={order.status} locale={locale} />
      </div>

      <div className="grid-stack gap-5 p-5 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint">{t(locale, "common.product")}</p>
          <p className="break-token mt-1 text-[15.5px] font-semibold tracking-[-0.02em] text-white">{order.product_name || order.products?.name || "—"}</p>
          <div className="mt-3 grid-stack gap-2 text-[12.5px] text-muted sm:grid-cols-2">
            <p>
              <span className="text-faint">{t(locale, "common.amount")}:</span>{" "}
              <strong className="font-semibold text-white">{formatMoney(order.amount_expected ?? order.amount_paid, order.currency as "PHP" | "USD")}</strong>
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
              <p className="break-token mt-1 text-[12.5px] leading-relaxed text-red-100/90">{order.rejection_reason}</p>
            </div>
          )}

          {order.status === "delivered" && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-[rgba(52,211,153,0.25)] bg-[rgba(16,185,129,0.06)] px-3 py-2.5">
              <Mail size={14} className="mt-0.5 shrink-0 text-emerald-300" />
              <p className="text-[12px] leading-relaxed text-emerald-100/85">{t(locale, "order.deliveryInstruction")}</p>
            </div>
          )}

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
