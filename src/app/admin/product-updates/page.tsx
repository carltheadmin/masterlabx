import { Mail, RotateCcw, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDateTime } from "@/lib/format";
import { removeProductUpdateSubscriberAction, retryProductNotificationCampaignAction } from "@/lib/actions/product-updates-admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Product Updates · Admin", robots: { index: false, follow: false } };

export default async function ProductUpdatesAdminPage() {
  const admin = createSupabaseAdminClient();
  const [subscriberCount, subscribersResult, campaignsResult] = await Promise.all([
    admin.from("product_update_subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
    admin.from("product_update_subscribers").select("id,email,consent_at,created_at").is("unsubscribed_at", null).order("created_at", { ascending: false }).limit(250),
    admin.from("product_notification_campaigns").select("id,product_id,product_snapshot,notifications_enabled,status,created_at,updated_at").order("created_at", { ascending: false }).limit(100),
  ]);
  const campaigns = campaignsResult.data ?? [];
  const campaignIds = campaigns.map((item) => item.id);
  const deliveriesResult = campaignIds.length
    ? await admin.from("product_notification_deliveries").select("campaign_id,status,recipient_email,last_error,attempts,sent_at").in("campaign_id", campaignIds).limit(20000)
    : { data: [] as { campaign_id: string; status: string; recipient_email: string; last_error: string | null; attempts: number; sent_at: string | null }[] };
  const deliveryGroups = new Map<string, { sent: number; failed: number; pending: number; sending: number; lastErrors: string[]; rows: { email: string; status: string; error: string | null; attempts: number; sentAt: string | null }[] }>();
  for (const row of deliveriesResult.data ?? []) {
    const group = deliveryGroups.get(row.campaign_id) ?? { sent: 0, failed: 0, pending: 0, sending: 0, lastErrors: [], rows: [] };
    if (row.status === "sent") group.sent++;
    else if (row.status === "failed") { group.failed++; if (row.last_error && group.lastErrors.length < 2) group.lastErrors.push(row.last_error); }
    else if (row.status === "sending") group.sending++;
    else group.pending++;
    group.rows.push({ email: row.recipient_email, status: row.status, error: row.last_error, attempts: row.attempts, sentAt: row.sent_at });
    deliveryGroups.set(row.campaign_id, group);
  }
  const providerReady = Boolean(process.env.RESEND_API_KEY && process.env.PRODUCT_UPDATES_FROM);
  const schedulerReady = Boolean(process.env.CRON_SECRET);

  return (
    <div>
      <AdminPageHeader title="Product update emails" description="Manage explicit opt-in subscribers and monitor the one-time notification queue for each newly published product." />
      {(!providerReady || !schedulerReady) && (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-[12px] leading-relaxed text-muted">
          {!providerReady && <>Email delivery is queued, but the sender is not configured. Add server-only <code>RESEND_API_KEY</code> and <code>PRODUCT_UPDATES_FROM</code> environment variables in Vercel. </>}
          {!schedulerReady && <>The background queue is not configured yet; add <code>CRON_SECRET</code> in Vercel so the scheduled worker can authenticate. </>}
          Retry failed deliveries here after setup. Never use a <code>NEXT_PUBLIC_</code> prefix for these secrets.
        </div>
      )}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4"><Users size={17} className="text-orange-bright" /><div><p className="text-[10px] font-bold uppercase tracking-wider text-faint">Active subscribers</p><p className="mt-1 text-xl font-semibold text-paper">{subscriberCount.count ?? 0}</p></div></div>
        <div className="card flex items-center gap-3 p-4"><Mail size={17} className="text-orange-bright" /><div><p className="text-[10px] font-bold uppercase tracking-wider text-faint">Email service</p><p className="mt-1 text-sm font-semibold text-paper">{providerReady ? "Configured" : "Needs configuration"}</p></div></div>
      </div>

      <section className="card mb-5 overflow-hidden">
        <div className="border-b border-line/70 px-4 py-3"><h2 className="text-[14px] font-semibold text-paper">Subscribers</h2><p className="mt-0.5 text-[11px] text-faint">Showing up to 250 active email addresses. Consent is recorded when they opt in.</p></div>
        {(subscribersResult.data ?? []).length ? (
          <div className="divide-y divide-line/60">
            {(subscribersResult.data ?? []).map((subscriber) => (
              <div key={subscriber.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0"><p className="break-all text-[12.5px] text-paper">{subscriber.email}</p><p className="mt-1 text-[10.5px] text-faint">Consented {formatDateTime(subscriber.consent_at)}</p></div>
                <form action={removeProductUpdateSubscriberAction}><input type="hidden" name="id" value={subscriber.id} /><button type="submit" className="btn btn-ghost btn-sm">Remove</button></form>
              </div>
            ))}
          </div>
        ) : <p className="px-4 py-8 text-center text-[12px] text-muted">No active subscribers yet.</p>}
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line/70 px-4 py-3"><h2 className="text-[14px] font-semibold text-paper">Published product notifications</h2><p className="mt-0.5 text-[11px] text-faint">A campaign is created only on the first transition to Published. Existing recipients stay marked sent if retries are run.</p></div>
        {campaigns.length ? (
          <div className="divide-y divide-line/60">
            {campaigns.map((campaign) => {
              const product = campaign.product_snapshot as { name?: string };
              const stats = deliveryGroups.get(campaign.id) ?? { sent: 0, failed: 0, pending: 0, sending: 0, lastErrors: [], rows: [] };
              return (
                <article key={campaign.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0"><h3 className="break-words text-[13px] font-semibold text-paper">{product?.name ?? "Product notification"}</h3><p className="mt-1 text-[10.5px] text-faint">{campaign.notifications_enabled ? "Email enabled" : "Email disabled before publishing"} · queued {formatDateTime(campaign.created_at)}</p></div>
                    <span className={`badge ${campaign.status === "sent" ? "badge-success" : campaign.status === "failed" || campaign.status === "partial" ? "badge-warn" : "badge-neutral"}`}>{campaign.status}</span>
                  </div>
                  {campaign.notifications_enabled && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted"><span>Sent: <strong className="text-paper">{stats.sent}</strong></span><span>Failed: <strong className="text-paper">{stats.failed}</strong></span><span>Pending: <strong className="text-paper">{stats.pending + stats.sending}</strong></span></div>}
                  {stats.lastErrors.map((message) => <p key={message} className="mt-2 break-words text-[10.5px] text-red-300">{message}</p>)}
                  {stats.rows.length > 0 && <details className="mt-3"><summary className="cursor-pointer text-[11px] font-semibold text-orange-bright">Delivery details ({stats.rows.length})</summary><div className="mt-2 max-h-56 space-y-2 overflow-y-auto rounded-lg border border-line/70 p-3">{stats.rows.map((delivery) => <div key={delivery.email} className="flex flex-wrap items-start justify-between gap-2 text-[10.5px]"><div className="min-w-0"><p className="break-all text-muted">{delivery.email}</p>{delivery.error && <p className="mt-0.5 break-words text-red-300">{delivery.error}</p>}</div><span className="shrink-0 text-faint">{delivery.status} · {delivery.attempts} attempt{delivery.attempts === 1 ? "" : "s"}{delivery.sentAt ? ` · ${formatDateTime(delivery.sentAt)}` : ""}</span></div>)}</div></details>}
                  {campaign.notifications_enabled && stats.failed > 0 && <form action={retryProductNotificationCampaignAction} className="mt-3"><input type="hidden" name="campaignId" value={campaign.id} /><button type="submit" className="btn btn-secondary btn-sm"><RotateCcw size={12} /> Retry failed ({stats.failed})</button></form>}
                </article>
              );
            })}
          </div>
        ) : <p className="px-4 py-8 text-center text-[12px] text-muted">No product notifications have been triggered yet.</p>}
      </section>
    </div>
  );
}
