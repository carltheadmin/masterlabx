import Link from "next/link";
import { Users } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDate } from "@/lib/format";
import { updateCustomerAction } from "@/lib/actions/admin-orders";

export const metadata = { title: "Customers · Admin" };

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const admin = createSupabaseAdminClient();

  let request = admin
    .from("profiles")
    .select("id,full_name,email,country,role,is_blocked,created_at")
    .eq("role", "customer")
    .order("created_at", { ascending: false })
    .limit(300);
  if (query) request = request.or(`full_name.ilike.%${query}%,email.ilike.%${query}%`);
  const { data: customers } = await request;

  const { data: orderCounts } = await admin.from("orders").select("user_id,status");
  const counts = new Map<string, { total: number; delivered: number }>();
  for (const order of orderCounts ?? []) {
    const current = counts.get(order.user_id) ?? { total: 0, delivered: 0 };
    current.total += 1;
    if (order.status === "delivered") current.delivered += 1;
    counts.set(order.user_id, current);
  }

  return (
    <div>
      <AdminPageHeader
        title="Customers"
        description="Registered customers only. There is exactly one admin account and no public admin registration."
      />
      {params.saved === "1" && <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-200">Customer updated.</p>}

      <form method="get" className="mb-3 flex flex-wrap gap-2">
        <input name="q" defaultValue={query} className="field max-w-xs" placeholder="Search name or email" aria-label="Search customers" />
        <button type="submit" className="btn btn-secondary btn-sm">Search</button>
      </form>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Country</th>
              <th>Orders</th>
              <th>Delivered</th>
              <th>Joined</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(customers ?? []).map((customer) => {
              const stats = counts.get(customer.id) ?? { total: 0, delivered: 0 };
              return (
                <tr key={customer.id}>
                  <td>
                    <p className="font-semibold text-white">{customer.full_name || "—"}</p>
                    <p className="break-all text-[11px] text-faint">{customer.email}</p>
                  </td>
                  <td className="text-[12px] text-muted">{customer.country || "—"}</td>
                  <td className="text-white">{stats.total}</td>
                  <td className="text-emerald-300">{stats.delivered}</td>
                  <td className="whitespace-nowrap text-[11.5px] text-faint">{formatDate(customer.created_at)}</td>
                  <td>{customer.is_blocked ? <span className="badge badge-danger">Blocked</span> : <span className="badge badge-success">Active</span>}</td>
                  <td className="text-right">
                    <form action={updateCustomerAction}>
                      <input type="hidden" name="id" value={customer.id} />
                      <input type="hidden" name="action" value={customer.is_blocked ? "unblock" : "block"} />
                      <button type="submit" className={`btn btn-sm ${customer.is_blocked ? "btn-secondary" : "btn-ghost"}`}>
                        {customer.is_blocked ? "Unblock" : "Block"}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {(customers ?? []).length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center">
                  <Users size={20} className="mx-auto text-purple-bright" />
                  <p className="mt-2 text-[12px] text-muted">No customers match this search.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[11px] text-faint">
        Blocking a customer prevents admin actions on their account; verify your policy before using it. To review a specific order, open{" "}
        <Link href="/admin/orders" className="link">Orders</Link>.
      </p>
    </div>
  );
}
