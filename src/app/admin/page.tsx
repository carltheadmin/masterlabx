import Link from "next/link";
import { AlertTriangle, ArrowRight, BadgeCheck, Bell, Boxes, Clock3, ShoppingCart, TrendingUp, Users, Wallet } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDateTime, formatMoney } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/account/order-card";
import { getLocale } from "@/lib/locale";

export default async function AdminOverviewPage() {
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();

  const [products, published, orders, delivered, pendingReview, rejected, customers, verifiedOrders, recent, revenue] = await Promise.all([
    admin.from("products").select("id", { count: "exact", head: true }),
    admin.from("products").select("id", { count: "exact", head: true }).eq("status", "published"),
    admin.from("orders").select("id", { count: "exact", head: true }),
    admin.from("orders").select("id", { count: "exact", head: true }).eq("status", "delivered"),
    admin.from("orders").select("id", { count: "exact", head: true }).eq("status", "receipt_submitted"),
    admin.from("orders").select("id", { count: "exact", head: true }).eq("status", "rejected"),
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    admin.from("orders").select("id,amount_paid,currency,price_php,price_usd,payment_method").in("status", ["verified", "delivered"]),
    admin.from("orders").select("id,order_code,product_name,customer_email,status,amount_expected,currency,created_at").order("created_at", { ascending: false }).limit(6),
    admin.from("orders").select("amount_expected,currency,status").in("status", ["verified", "delivered"]),
  ]);

  const revenueByCurrency = { PHP: 0, USD: 0 };
  for (const order of revenue.data ?? []) {
    const amount = Number(order.amount_expected ?? 0);
    if (order.currency === "USD") revenueByCurrency.USD += amount;
    else revenueByCurrency.PHP += amount;
  }

  const stats = [
    { label: "Total products", value: products.count ?? 0, icon: Boxes, href: "/admin/products" },
    { label: "Published products", value: published.count ?? 0, icon: BadgeCheck, href: "/admin/products?status=published" },
    { label: "Total orders", value: orders.count ?? 0, icon: ShoppingCart, href: "/admin/orders" },
    { label: "Successful orders", value: delivered.count ?? 0, icon: TrendingUp, href: "/admin/orders?status=delivered" },
    { label: "Awaiting payment review", value: pendingReview.count ?? 0, icon: Clock3, href: "/admin/verification", highlight: (pendingReview.count ?? 0) > 0 },
    { label: "Rejected receipts", value: rejected.count ?? 0, icon: AlertTriangle, href: "/admin/orders?status=rejected" },
    { label: "Customers", value: customers.count ?? 0, icon: Users, href: "/admin/customers" },
    { label: "Verified orders", value: verifiedOrders.count ?? 0, icon: Wallet, href: "/admin/orders?status=verified" },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Live store figures from Supabase. Pending payments are counted separately from verified revenue — nothing is inflated."
        action={
          <Link href="/admin/products/new" className="btn btn-primary btn-sm">
            <Boxes size={14} /> Add Product
          </Link>
        }
      />

      <div className="grid-stack gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`card card-hover p-4 ${stat.highlight ? "border-[rgba(251,191,36,0.4)]!" : ""}`}
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-elevated ${stat.highlight ? "text-amber-300" : "text-orange-bright"}`}>
                <stat.icon size={15} />
              </span>
              <ArrowRight size={12} className="text-faint" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-display)] text-[25px] font-bold leading-none text-paper">{stat.value}</p>
            <p className="mt-1.5 text-[11px] text-faint">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid-stack gap-4 lg:grid-cols-[1fr_320px]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
            <h2 className="text-[13.5px] text-paper">Recent orders</h2>
            <Link href="/admin/orders" className="text-[11.5px] text-orange-light hover:text-paper">
              All orders
            </Link>
          </div>
          {(recent.data ?? []).length === 0 ? (
            <p className="px-4 py-10 text-center text-[12.5px] text-muted">No orders yet. Orders appear here as customers check out.</p>
          ) : (
            <div className="table-wrap rounded-none! border-0!">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {(recent.data ?? []).map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`} className="font-semibold text-paper hover:text-orange-light">
                          {order.order_code}
                        </Link>
                        <p className="max-w-[180px] truncate text-[11px] text-faint">{order.product_name}</p>
                      </td>
                      <td className="break-all text-[12px] text-muted">{order.customer_email}</td>
                      <td className="whitespace-nowrap text-[12px] text-paper">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</td>
                      <td><StatusBadge status={order.status} locale={locale} /></td>
                      <td className="whitespace-nowrap text-[11.5px] text-faint">{formatDateTime(order.created_at, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card p-4">
            <h2 className="text-[13.5px] text-paper">Revenue from verified orders</h2>
            <p className="mt-1 text-[11px] text-faint">Only verified or delivered orders are counted.</p>
            <div className="mt-3 space-y-1.5">
              <p className="font-[family-name:var(--font-display)] text-[22px] font-bold text-paper">{formatMoney(revenueByCurrency.PHP, "PHP")}</p>
              <p className="text-[12px] text-muted">USD {formatMoney(revenueByCurrency.USD, "USD").replace("US$", "")}</p>
            </div>
            <Link href="/admin/orders?status=verified" className="btn btn-secondary btn-sm mt-3 w-full">
              Review verified orders
            </Link>
          </div>

          <div className="card p-4">
            <h2 className="text-[13.5px] text-paper">Needs attention</h2>
            <ul className="mt-2 space-y-2 text-[12px]">
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Receipts to review</span>
                <Link href="/admin/verification" className="flex items-center gap-1 font-semibold text-orange-light hover:text-paper">
                  <Bell size={12} /> {pendingReview.count ?? 0}
                </Link>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Rejected receipts</span>
                <Link href="/admin/orders?status=rejected" className="font-semibold text-orange-light hover:text-paper">
                  {rejected.count ?? 0}
                </Link>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted">Unpublished drafts</span>
                <Link href="/admin/products?status=draft" className="font-semibold text-orange-light hover:text-paper">
                  {(products.count ?? 0) - (published.count ?? 0)}
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
