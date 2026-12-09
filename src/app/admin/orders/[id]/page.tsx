import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, History, Mail, User } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getReceiptSignedUrl, PAYMENT_LABELS } from "@/lib/orders";
import { signedUrl } from "@/lib/uploads";
import { StatusBadge } from "@/components/account/order-card";
import { ApproveRejectControls, DeliveryConfirmation } from "@/components/admin/order-review";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Order · Admin" };

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ verified?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();

  const [{ data: order }, { data: events }] = await Promise.all([
    admin
      .from("orders")
      .select("*, profiles!orders_user_id_fkey(full_name,email,country), products(name,slug,banner_path,skill_file_path,masterprompt_file_path,video_guide_path), receipts(*)")
      .eq("id", id)
      .maybeSingle(),
    admin.from("order_events").select("id,event,actor_role,detail,created_at").eq("order_id", id).order("created_at", { ascending: true }),
  ]);

  if (!order) notFound();

  const receipts = ((order.receipts ?? []) as { id: string; file_name: string; amount: number; currency: string; reference_id: string; paid_on: string; status: string; admin_note: string | null; created_at: string; file_path: string }[]).sort(
    (a, b) => (a.created_at < b.created_at ? 1 : -1)
  );
  const currentReceipt = receipts.find((receipt) => receipt.id === order.current_receipt_id) ?? receipts[0] ?? null;
  const receiptUrls = await Promise.all(receipts.map(async (receipt) => ({ id: receipt.id, url: await getReceiptSignedUrl(receipt.id, { userId: "", isAdmin: true }) })));
  const product = order.products as { skill_file_path: string | null; masterprompt_file_path: string | null; video_guide_path: string | null } | null;
  const profile = order.profiles as { full_name: string; email: string; country: string } | null;

  const privateFiles = await Promise.all(
    [
      { label: "Claude Skill", path: product?.skill_file_path },
      { label: "Bonus Masterprompt", path: product?.masterprompt_file_path },
      { label: "Full video guide", path: product?.video_guide_path },
    ].map(async (file) => ({ ...file, url: file.path ? await signedUrl("product-files", file.path, 900) : null }))
  );

  const canReview = ["receipt_submitted", "rejected"].includes(order.status) && Boolean(currentReceipt);

  return (
    <div>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] text-faint hover:text-white">
        <ArrowLeft size={12} /> All orders
      </Link>
      <AdminPageHeader
        title={order.order_code}
        description={`${order.product_name} · ${formatDateTime(order.created_at, locale)}`}
        action={<StatusBadge status={order.status} locale={locale} />}
      />

      {query.verified === "1" && (
        <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-200">
          Payment verified. Now send the files through Gmail and confirm delivery below.
        </p>
      )}
      {query.error === "not_reviewable" && (
        <p className="mb-3 rounded-lg border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-3 py-2 text-[12px] text-amber-200">
          That order is not waiting for receipt review.
        </p>
      )}

      <div className="grid-stack gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-[13.5px] text-white">Customer & delivery</h2>
            <dl className="mt-3 grid-stack gap-3 text-[12px] sm:grid-cols-2">
              <div>
                <dt className="text-faint">Customer</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-white">
                  <User size={12} className="text-purple-bright" /> {profile?.full_name || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-faint">Registered Gmail</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 break-all font-semibold text-white">
                  <Mail size={12} className="text-purple-bright" /> {order.customer_email || profile?.email}
                </dd>
              </div>
              <div>
                <dt className="text-faint">Country</dt>
                <dd className="mt-0.5 text-white">{profile?.country || "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Payment method</dt>
                <dd className="mt-0.5 text-white">{PAYMENT_LABELS[order.payment_method] ?? order.payment_method}</dd>
              </div>
              <div>
                <dt className="text-faint">Expected amount</dt>
                <dd className="mt-0.5 text-white">{formatMoney(order.amount_expected, order.currency as "PHP" | "USD")}</dd>
              </div>
              <div>
                <dt className="text-faint">Receipt amount</dt>
                <dd className="mt-0.5 text-white">{order.amount_paid ? formatMoney(order.amount_paid, order.currency as "PHP" | "USD") : "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Verified</dt>
                <dd className="mt-0.5 text-white">{order.verified_at ? formatDateTime(order.verified_at, locale) : "—"}</dd>
              </div>
              <div>
                <dt className="text-faint">Delivered</dt>
                <dd className="mt-0.5 text-white">{order.delivered_at ? formatDateTime(order.delivered_at, locale) : "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <h2 className="text-[13.5px] text-white">Private product files</h2>
            <p className="mt-0.5 text-[11px] text-faint">Signed links expire in 15 minutes and are never shown to customers.</p>
            <div className="mt-3 space-y-2">
              {privateFiles.map((file) => (
                <div key={file.label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2">
                  <span className="text-[12px] text-white">{file.label}</span>
                  {file.url ? (
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <Download size={12} /> Download
                    </a>
                  ) : (
                    <span className="text-[11px] text-faint">Not uploaded</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[13.5px] text-white">
              <FileText size={14} className="text-purple-bright" /> Receipt history ({receipts.length})
            </h2>
            {receipts.length === 0 ? (
              <p className="mt-2 text-[12px] text-muted">No receipt submitted yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {receipts.map((receipt) => {
                  const url = receiptUrls.find((item) => item.id === receipt.id)?.url;
                  return (
                    <div key={receipt.id} className="rounded-xl border border-line bg-ink-2 px-3.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12px] font-semibold text-white">{receipt.file_name || "receipt"}</p>
                        <span className={`badge ${receipt.status === "approved" ? "badge-success" : receipt.status === "rejected" ? "badge-danger" : "badge-warn"}`}>
                          {receipt.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-faint">
                        {formatMoney(receipt.amount, receipt.currency as "PHP" | "USD")} · ref {receipt.reference_id || "—"} · paid {receipt.paid_on} · submitted {formatDateTime(receipt.created_at, locale)}
                      </p>
                      {receipt.admin_note && <p className="mt-1 text-[11px] text-red-200/80">Note: {receipt.admin_note}</p>}
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-2">
                          <FileText size={12} /> Open file (5 min link)
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[13.5px] text-white">
              <History size={14} className="text-purple-bright" /> Order events
            </h2>
            <ol className="mt-3 space-y-2">
              {(events ?? []).map((event) => (
                <li key={event.id} className="flex items-start justify-between gap-3 border-b border-line/60 pb-2 text-[11.5px] last:border-0">
                  <div>
                    <p className="font-semibold text-white">{String(event.event).replaceAll("_", " ")}</p>
                    <p className="text-[10.5px] text-faint">{event.actor_role}</p>
                  </div>
                  <span className="whitespace-nowrap text-[10.5px] text-faint">{formatDateTime(event.created_at, locale)}</span>
                </li>
              ))}
              {(events ?? []).length === 0 && <li className="text-[12px] text-faint">No events recorded.</li>}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-4">
            <h2 className="text-[13.5px] text-white">Payment review</h2>
            <div className="mt-3">
              <ApproveRejectControls orderId={order.id} receiptId={currentReceipt?.id ?? null} canReview={canReview} />
            </div>
          </section>
          <section className="card p-4">
            <h2 className="text-[13.5px] text-white">Manual delivery</h2>
            <div className="mt-3">
              <DeliveryConfirmation
                orderId={order.id}
                status={order.status}
                customerEmail={order.customer_email || profile?.email || ""}
                alreadyDeliveredAt={order.delivered_at}
              />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
