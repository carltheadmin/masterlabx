import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getMyOrders } from "@/lib/data";
import { t } from "@/lib/i18n";
import { OrderCard } from "@/components/account/order-card";

export const metadata = { title: "My Orders" };

export default async function OrdersPage() {
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const orders = await getMyOrders(auth.user.id);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] text-white">{t(locale, "account.orders")}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {locale === "fil"
              ? "Kasama ang kasaysayan ng resibo at status ng delivery sa bawat order."
              : "Each order keeps its full receipt history and delivery status."}
          </p>
        </div>
        <Link href="/store" className="btn btn-secondary btn-sm">
          {locale === "fil" ? "Mag-order pa" : "Order another"} <ArrowRight size={13} />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="surface px-6 py-14 text-center">
          <ShoppingBag size={22} className="mx-auto text-purple-bright" />
          <h2 className="mt-3 text-[16px] text-white">{t(locale, "account.noOrders")}</h2>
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
