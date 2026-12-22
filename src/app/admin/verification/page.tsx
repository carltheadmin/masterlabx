import Link from "next/link";
import { BadgeCheck, FileText } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getReceiptSignedUrl } from "@/lib/orders";
import { StatusBadge } from "@/components/account/order-card";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Payment Verification · Admin" };

export default async function VerificationPage() {
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();
  const { data: orders } = await admin
    .from("orders")
    .select("id,order_code,customer_name,customer_email,amount_expected,amount_paid,currency,status,payment_method,created_at,current_receipt_id")
    .in("status", ["receipt_submitted", "rejected", "pending"])
    .order("created_at", { ascending: true });

  // Receipts are fetched separately: embedding them here is ambiguous because
  // orders and receipts reference each other twice.
  const orderIds = (orders ?? []).map((order) => order.id);
  const { data: receiptRows } = orderIds.length
    ? await admin
        .from("receipts")
        .select("id,order_id,file_name,mime_type,amount,currency,reference_id,paid_on,created_at,status,file_path")
        .in("order_id", orderIds)
        .order("created_at", { ascending: false })
    : { data: [] as never[] };
  const receiptsByOrder = new Map<string, typeof receiptRows>();
  for (const receipt of receiptRows ?? []) {
    const list = receiptsByOrder.get(receipt.order_id) ?? [];
    list.push(receipt);
    receiptsByOrder.set(receipt.order_id, list);
  }

  const rows = await Promise.all(
    (orders ?? []).map(async (order) => {
      const receipts = receiptsByOrder.get(order.id) ?? [];
      const latest = receipts.find((receipt) => receipt.id === order.current_receipt_id) ?? receipts[0] ?? null;
      return {
        ...order,
        latest,
        url: latest ? await getReceiptSignedUrl(latest.id, { userId: "", isAdmin: true }) : null,
      };
    })
  );

  const awaiting = rows.filter((row) => row.status === "receipt_submitted");
  const others = rows.filter((row) => row.status !== "receipt_submitted");

  return (
    <div>
      <AdminPageHeader
        title="Payment verification"
        description="Open the actual receipt, compare it with the real payment, then approve with a message or decline with a reason. Receipts never approve an order automatically."
      />

      <section>
        <h2 className="mb-2 flex items-center gap-2 text-[13.5px] text-paper">
          <BadgeCheck size={14} className="text-orange-bright" /> Awaiting review ({awaiting.length})
        </h2>
        {awaiting.length === 0 ? (
          <div className="surface px-5 py-10 text-center text-[12.5px] text-muted">No receipts are waiting for review.</div>
        ) : (
          <div className="grid-stack gap-3 lg:grid-cols-2">
            {awaiting.map((order) => (
              <div key={order.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link href={`/admin/orders/${order.id}`} className="text-[13.5px] font-semibold text-paper hover:text-orange-light">
                      {order.order_code}
                    </Link>
                    <p className="mt-0.5 truncate text-[12px] font-semibold text-paper">{order.customer_name || "—"}</p>
                    <p className="break-all text-[11.5px] text-faint">{order.customer_email}</p>
                  </div>
                  <StatusBadge status={order.status} locale={locale} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[11.5px]">
                  <div>
                    <dt className="text-faint">Expected</dt>
                    <dd className="font-semibold text-paper">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</dd>
                  </div>
                  <div>
                    <dt className="text-faint">Receipt amount</dt>
                    <dd className={`font-semibold ${Number(order.latest?.amount) === Number(order.amount_expected) ? "text-emerald-300" : "text-amber-300"}`}>
                      {order.latest ? formatMoney(order.latest.amount, order.latest.currency as "PHP" | "USD") : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-faint">Reference</dt>
                    <dd className="truncate text-paper">{order.latest?.reference_id || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-faint">Paid on</dt>
                    <dd className="text-paper">{order.latest?.paid_on ?? "—"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-faint">Submitted</dt>
                    <dd className="text-paper">{formatDateTime(order.latest?.created_at, locale)}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-2">
                  {order.url ? (
                    <a href={order.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <FileText size={12} /> Open receipt
                    </a>
                  ) : (
                    <span className="text-[11px] text-faint">Receipt unavailable</span>
                  )}
                  <Link href={`/admin/orders/${order.id}`} className="btn btn-primary btn-sm">
                    Review order
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {others.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2 text-[13.5px] text-paper">Awaiting payment / rejected ({others.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Expected</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {others.map((order) => (
                  <tr key={order.id}>
                    <td className="font-semibold text-paper">{order.order_code}</td>
                    <td className="break-all text-[11.5px] text-muted">{order.customer_email}</td>
                    <td className="whitespace-nowrap text-paper">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</td>
                    <td><StatusBadge status={order.status} locale={locale} /></td>
                    <td className="whitespace-nowrap text-[11.5px] text-faint">{formatDateTime(order.created_at, locale)}</td>
                    <td className="text-right">
                      <Link href={`/admin/orders/${order.id}`} className="btn btn-ghost btn-sm">Open</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
