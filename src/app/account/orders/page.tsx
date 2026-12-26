import Link from "next/link";
import { AlertCircle, ArrowRight, ShoppingBag } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getMyOrdersWithStatus } from "@/lib/data";
import { t } from "@/lib/i18n";
import { OrderCard } from "@/components/account/order-card";

export const metadata = { title: "My Orders" };

export default async function OrdersPage() {
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const { orders, error } = await getMyOrdersWithStatus(auth.user.id, auth.emailVerified ? auth.user.email : null);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] text-paper">{t(locale, "account.orders")}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {locale === "fil"
              ? "Kasama ang kasaysayan ng resibo at status ng delivery sa bawat order."
              : "Each order keeps its full receipt history and delivery status."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/track" className="btn btn-ghost btn-sm">
            {locale === "fil" ? "Buksan ang tracking link" : "Open a tracking link"}
          </Link>
          <Link href="/store" className="btn btn-secondary btn-sm">
            {locale === "fil" ? "Mag-order pa" : "Order another"} <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.06)] px-4 py-3">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-300" />
          <p className="break-words text-[12px] leading-relaxed text-red-300/90">
            {locale === "fil"
              ? "Hindi makuha ngayon ang listahan ng order. I-reload ang page — naka-save pa rin ang mga order mo."
              : "Your order list could not be loaded just now. Reload the page — your orders are still saved."}
            <span className="mt-1 block break-all font-mono text-[10.5px] text-red-300/70">{error}</span>
          </p>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="surface px-6 py-14 text-center">
          <ShoppingBag size={22} className="mx-auto text-orange-bright" />
          <h2 className="mt-3 text-[16px] text-paper">{error ? (locale === "fil" ? "Pansamantalang hindi available" : "Temporarily unavailable") : t(locale, "account.noOrders")}</h2>
          <p className="mx-auto mt-1.5 max-w-[38ch] text-[12.5px] leading-relaxed text-muted">
            {error
              ? locale === "fil"
                ? "Subukan ulit sa ilang segundo."
                : "Try again in a moment."
              : locale === "fil"
                ? "Kung nag-order ka na, buksan ang private tracking link na ibinigay pagkatapos ng checkout."
                : "If you already ordered, the private tracking link you received after checkout always shows the latest status."}
          </p>
          <Link href="/store" className="btn btn-primary btn-sm mt-4">
            {t(locale, "common.exploreStore")}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
