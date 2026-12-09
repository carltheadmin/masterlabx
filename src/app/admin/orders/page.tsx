import Link from "next/link";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/account/order-card";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Orders · Admin" };

const statuses = ["", "pending", "receipt_submitted", "rejected", "verified", "delivered", "cancelled"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const status = statuses.includes(params.status ?? "") ? (params.status ?? "") : "";
  const query = (params.q ?? "").trim().slice(0, 80);

  const admin = createSupabaseAdminClient();
  let request = admin
    .from("orders")
    .select("id,order_code,customer_email,product_name,amount_expected,amount_paid,currency,status,payment_method,created_at,delivered_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) request = request.eq("status", status);
  if (query) request = request.or(`order_code.ilike.%${query}%,customer_email.ilike.%${query}%,product_name.ilike.%${query}%`);
  const { data: orders } = await request;

  return (
    <div>
      <AdminPageHeader
        title="Orders"
        description="Every order, its payment review state, and its delivery timestamp. One product per order."
      />

      <form method="get" className="mb-3 flex flex-wrap gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={query} className="field max-w-xs" placeholder="Search order ID, email, or product" aria-label="Search orders" />
        <button type="submit" className="btn btn-secondary btn-sm">Search</button>
      </form>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {statuses.map((value) => (
          <Link
            key={value || "all"}
            href={value ? `/admin/orders?status=${value}${query ? `&q=${encodeURIComponent(query)}` : ""}` : "/admin/orders"}
            className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold capitalize ${
              status === value ? "border-purple-bright bg-[rgba(112,40,232,0.16)] text-white" : "border-line text-muted hover:text-white"
            }`}
          >
            {value ? value.replace("_", " ") : "All"}
          </Link>
        ))}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Placed</th>
              <th>Delivered</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id}>
                <td className="whitespace-nowrap font-semibold text-white">{order.order_code}</td>
                <td className="max-w-[190px] break-all text-[11.5px] text-muted">{order.customer_email}</td>
                <td className="max-w-[170px] truncate text-[12px] text-muted">{order.product_name}</td>
                <td className="whitespace-nowrap text-white">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</td>
                <td className="text-[11.5px] uppercase text-muted">{order.payment_method}</td>
                <td><StatusBadge status={order.status} locale={locale} /></td>
                <td className="whitespace-nowrap text-[11px] text-faint">{formatDateTime(order.created_at, locale)}</td>
                <td className="whitespace-nowrap text-[11px] text-faint">{order.delivered_at ? formatDateTime(order.delivered_at, locale) : "—"}</td>
                <td className="text-right">
                  <Link href={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm">Open</Link>
                </td>
              </tr>
            ))}
            {(orders ?? []).length === 0 && (
              <tr>
                <td colSpan={9} className="py-10 text-center text-[12px] text-muted">No orders match this filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
