import Link from "next/link";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/account/order-card";
import { getLocale } from "@/lib/locale";
import { PAYMENT_LABELS } from "@/lib/orders";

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
    .select("id,order_code,customer_name,customer_email,product_name,amount_expected,amount_paid,currency,status,payment_method,created_at,delivered_at,current_receipt_id,reference_id")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) request = request.eq("status", status);
  if (query)
    request = request.or(
      `order_code.ilike.%${query}%,customer_email.ilike.%${query}%,customer_name.ilike.%${query}%,product_name.ilike.%${query}%,reference_id.ilike.%${query}%`
    );
  const { data: orders, error: ordersError } = await request;
  if (ordersError) console.error("[admin/orders] list query failed:", ordersError.message);

  return (
    <div>
      <AdminPageHeader
        title="Orders"
        description="Every order from checkout, with the name and Gmail the customer gave, their receipt, and the current review state."
      />

      {ordersError && (
        <p className="mb-3 break-words rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.06)] px-3 py-2 text-[12px] leading-relaxed text-red-100/90">
          The order list could not be loaded: <span className="font-mono text-[11px]">{ordersError.message}</span>
        </p>
      )}

      <form method="get" className="mb-3 flex flex-wrap gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={query} className="field max-w-xs" placeholder="Search order, name, Gmail, product, reference" aria-label="Search orders" />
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
              <th>Payment</th>
              <th>Receipt</th>
              <th>Status</th>
              <th>Submitted</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id}>
                <td className="whitespace-nowrap font-semibold text-white">{order.order_code}</td>
                <td className="max-w-[210px]">
                  <p className="truncate font-semibold text-white">{order.customer_name || "—"}</p>
                  <p className="break-all text-[11px] text-muted">{order.customer_email}</p>
                  {order.reference_id && <p className="mt-0.5 text-[10.5px] text-faint">ref {order.reference_id}</p>}
                </td>
                <td className="max-w-[170px] truncate text-[12px] text-muted">{order.product_name}</td>
                <td className="whitespace-nowrap text-white">
                  {formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}
                  {order.amount_paid !== null && Number(order.amount_paid) !== Number(order.amount_expected) && (
                    <span className="block text-[10.5px] text-amber-300">paid {formatMoney(order.amount_paid, order.currency as "PHP" | "USD")}</span>
                  )}
                </td>
                <td className="whitespace-nowrap text-[11.5px] uppercase text-muted">{PAYMENT_LABELS[order.payment_method] ?? order.payment_method}</td>
                <td className="whitespace-nowrap text-[11.5px]">
                  {order.current_receipt_id ? (
                    <span className="badge badge-warn">uploaded</span>
                  ) : (
                    <span className="text-faint">missing</span>
                  )}
                </td>
                <td><StatusBadge status={order.status} locale={locale} /></td>
                <td className="whitespace-nowrap text-[11px] text-faint">{formatDateTime(order.created_at, locale)}</td>
                <td className="text-right">
                  <Link href={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm">Open</Link>
                </td>
              </tr>
            ))}
            {(orders ?? []).length === 0 && (
              <tr>
                <td colSpan={9} className="py-10 text-center text-[12px] text-muted">
                  {ordersError ? "The order list could not be loaded — reload to try again." : "No orders match this filter."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
