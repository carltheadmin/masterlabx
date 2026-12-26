import Link from "next/link";
import { AlertCircle, ArrowRight, Bell, CheckCircle2, Clock3, MailCheck, Package, ShoppingBag, XCircle } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getMyNotifications, getMyOrdersWithStatus } from "@/lib/data";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { OrderCard } from "@/components/account/order-card";

export const metadata = { title: "My Account" };

export default async function AccountOverviewPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const params = await searchParams;
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const [{ orders, error: ordersError }, notifications] = await Promise.all([
    getMyOrdersWithStatus(auth.user.id, auth.emailVerified ? auth.user.email : null),
    getMyNotifications(auth.user.id, 5),
  ]);

  const delivered = orders.filter((order) => order.status === "delivered").length;
  const pending = orders.filter((order) => ["pending", "receipt_submitted"].includes(order.status)).length;
  const rejected = orders.filter((order) => order.status === "rejected").length;
  const unread = notifications.filter((notification) => !notification.read).length;

  const tiles = [
    { label: t(locale, "account.orders"), value: orders.length, icon: ShoppingBag, href: "/account/orders", tone: "text-paper" },
    { label: t(locale, "account.delivery"), value: delivered, icon: CheckCircle2, href: "/account/orders", tone: "text-emerald-300" },
    { label: locale === "fil" ? "Naghihintay" : "Awaiting review", value: pending, icon: Clock3, href: "/account/orders", tone: "text-amber-300" },
    { label: locale === "fil" ? "Tinanggihan" : "Rejected receipts", value: rejected, icon: XCircle, href: "/account/orders", tone: "text-red-300" },
  ];

  return (
    <div className="space-y-6">
      {params.welcome === "1" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(52,211,153,0.28)] bg-[rgba(16,185,129,0.07)] px-4 py-3">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
          <p className="text-[12.5px] leading-relaxed text-emerald-300/90">
            {locale === "fil"
              ? "Aktibo na ang account mo. Pumili ng Claude Skill sa tindahan para mag-order."
              : "Your account is active. Pick a Claude Skill in the store to place your first order."}
          </p>
        </div>
      )}

      {ordersError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.06)] px-4 py-3">
          <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-300" />
          <p className="break-words text-[12px] leading-relaxed text-red-300/90">
            {locale === "fil"
              ? "Hindi makuha ngayon ang mga order — hindi ito nangangahulugang wala kang order."
              : "Orders could not be loaded just now — this does not mean you have none."}
            <span className="mt-1 block break-all font-mono text-[10.5px] text-red-300/70">{ordersError}</span>
          </p>
        </div>
      )}

      {!auth.emailVerified && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-4 py-3">
          <MailCheck size={16} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <p className="text-[12.5px] font-semibold text-amber-300">
              {locale === "fil" ? "I-verify ang email address mo" : "Verify your email address"}
            </p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-amber-300/80">
              {t(locale, "auth.verifyHelp")}{" "}
              <Link href="/account/settings" className="underline underline-offset-2">
                {locale === "fil" ? "Mag-request ng bagong link" : "Request a new link"}
              </Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid-stack gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href} className="card card-hover group p-4">
            <div className="flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line/70 bg-white/[0.03] text-orange-bright">
                <tile.icon size={14} />
              </span>
              <ArrowRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className={`mt-3.5 font-[family-name:var(--font-display)] text-[26px] font-bold leading-none tracking-[-0.04em] ${tile.tone}`}>
              {tile.value}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-faint">{tile.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid-stack gap-5 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] tracking-[-0.02em] text-paper">{locale === "fil" ? "Kamakailang order" : "Recent orders"}</h2>
            {orders.length > 0 && (
              <Link href="/account/orders" className="text-[12px] text-orange-light hover:text-paper">
                {locale === "fil" ? "Lahat" : "View all"}
              </Link>
            )}
          </div>
          {orders.length === 0 ? (
            <div className="surface px-6 py-12 text-center">
              <Package size={22} className="mx-auto text-orange-bright" />
              <h3 className="mt-3 text-[15px] text-paper">{t(locale, "account.noOrders")}</h3>
              <p className="mt-1.5 text-[12.5px] text-muted">
                {locale === "fil" ? "Simulan sa pagpili ng Claude Skill." : "Start by choosing a Claude Skill."}
              </p>
              <Link href="/store" className="btn btn-primary btn-sm mt-4">
                {t(locale, "common.exploreStore")} <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 2).map((order) => (
                <OrderCard key={order.id} order={order} locale={locale} />
              ))}
            </div>
          )}
        </section>

        <aside>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] tracking-[-0.02em] text-paper">{t(locale, "account.notifications")}</h2>
            <Link href="/account/notifications" className="text-[12px] text-orange-light hover:text-paper">
              {unread > 0 ? `${unread} ${t(locale, "account.unread")}` : locale === "fil" ? "Lahat" : "View all"}
            </Link>
          </div>
          <div className="card divide-y divide-white/[0.06]">
            {notifications.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Bell size={18} className="mx-auto text-faint" />
                <p className="mt-2 text-[12px] text-muted">{t(locale, "account.noNotifications")}</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div key={notification.id} className="px-4 py-3">
                  <p className="text-[12.5px] font-semibold text-paper">
                    {locale === "fil" && notification.title_fil ? notification.title_fil : notification.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-muted">
                    {locale === "fil" && notification.body_fil ? notification.body_fil : notification.body}
                  </p>
                  <p className="mt-1 text-[10.5px] text-faint">{formatDate(notification.created_at, locale)}</p>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 rounded-xl border border-line/70 bg-elevated p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-faint">{locale === "fil" ? "Paalala sa delivery" : "Delivery reminder"}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{t(locale, "order.deliveryInstruction")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
