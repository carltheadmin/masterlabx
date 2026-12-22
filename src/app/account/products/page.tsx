import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Package, PlayCircle } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getDeliveredProducts } from "@/lib/data";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/format";

export const metadata = { title: "My Products" };

export default async function MyProductsPage() {
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const products = await getDeliveredProducts(auth.user.id);

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-[20px] text-paper">{t(locale, "account.products")}</h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
          {locale === "fil"
            ? "Dito nakalista ang mga order na na-verify at naihatid na. Pribadong ipinapadala sa Gmail ang aktwal na file — hindi kailanman may public download link."
            : "Verified deliveries are listed here. The actual files are sent privately by Gmail — there is never a public download link."}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="surface px-6 py-14 text-center">
          <Package size={22} className="mx-auto text-orange-bright" />
          <h2 className="mt-3 text-[16px] text-paper">{t(locale, "account.noProducts")}</h2>
          <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
            {locale === "fil"
              ? "Kapag na-verify ang bayad at nakumpirma ang delivery, lalabas dito ang produktong kasama ang status."
              : "Once payment is verified and delivery is confirmed, the product appears here with its status."}
          </p>
          <Link href="/store" className="btn btn-primary btn-sm mt-5">
            {t(locale, "common.exploreStore")} <ArrowRight size={13} />
          </Link>
        </div>
      ) : (
        <div className="grid-stack gap-3 sm:grid-cols-2">
          {products.map((item) => (
            <div key={item.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(184,148,62,0.3)] bg-[rgba(184,148,62,0.1)] text-orange-light">
                  <CheckCircle2 size={16} />
                </span>
                <span className={`badge ${item.status === "delivered" ? "badge-success" : "badge-info"}`}>
                  {t(locale, item.status === "delivered" ? "order.status.delivered" : "order.status.verified")}
                </span>
              </div>
              <h2 className="mt-3 text-[16px] text-paper">{item.product_name || item.products?.name}</h2>
              <p className="mt-1 text-[11.5px] text-faint">
                {item.order_code} · {formatDate(item.delivered_at, locale)}
              </p>
              <div className="mt-3 space-y-1.5 text-[12px] text-muted">
                <p className="flex items-center gap-1.5">
                  <PlayCircle size={12} className="text-orange-bright" /> {locale === "fil" ? "Video guide sa iyong Gmail" : "Video guide in your Gmail"}
                </p>
                <p className="flex items-center gap-1.5">
                  <Lock size={12} className="text-orange-bright" /> {locale === "fil" ? "Personal use na lisensya" : "Personal-use license"}
                </p>
              </div>
              <Link href={`/account/orders/${item.id}`} className="btn btn-secondary btn-sm mt-4 w-full">
                {locale === "fil" ? "Tingnan ang order" : "View order details"}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
