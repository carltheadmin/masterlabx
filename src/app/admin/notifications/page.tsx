import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getStoreAnnouncementHistory } from "@/lib/data";
import { AnnouncementSender } from "@/components/admin/announcement-sender";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { formatDateTime } from "@/lib/format";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Notifications · Admin" };

export default async function AdminNotificationsPage() {
  const locale = await getLocale();
  const admin = createSupabaseAdminClient();
  const [{ data: notifications }, announcements] = await Promise.all([
    admin.from("notifications").select("id,title,body,type,read,created_at").order("created_at", { ascending: false }).limit(100),
    getStoreAnnouncementHistory(100),
  ]);

  return (
    <div>
      <AdminPageHeader
        title="Notifications"
        description="Send anonymous public store announcements to registered customers. Customer-specific order alerts remain private."
      />

      <section className="mb-7 space-y-4">
        <AnnouncementSender initialRequestKey={randomUUID()} />
        <div className="card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-[14px] font-semibold text-paper">Announcement history</h2><p className="mt-1 text-[11px] text-faint">Public community messages only. No recipient list or customer profile data is shown.</p></div><span className="badge badge-neutral">{announcements.length} sent</span></div>
          {announcements.length ? <ol className="divide-y divide-line/70">{announcements.map((item) => <li key={item.id} className="py-3 first:pt-1 last:pb-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[12.5px] font-semibold text-paper">{item.title}</p><span className="badge badge-neutral">{item.category}</span></div><p className="mt-1 whitespace-pre-wrap text-[11.5px] leading-relaxed text-muted">{item.message}</p><p className="mt-1.5 text-[10px] text-faint">{formatDateTime(item.created_at, locale)}</p></li>)}</ol> : <p className="rounded-lg border border-line bg-ink-2 px-3 py-5 text-center text-[11.5px] text-faint">No community announcements sent yet.</p>}
        </div>
      </section>

      <div className="mb-3"><h2 className="text-[14px] font-semibold text-paper">Private order and account alerts</h2><p className="mt-1 text-[11px] text-faint">Admin-only operational history. This is not part of the public announcement feed.</p></div>
      {(notifications ?? []).length === 0 ? (
        <div className="surface px-5 py-10 text-center text-[12.5px] text-muted">
          No notifications yet. Customer notifications appear here after orders, receipts, and deliveries.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Message</th>
                <th>Type</th>
                <th>Read</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {(notifications ?? []).map((notification) => (
                <tr key={notification.id}>
                  <td className="font-semibold text-paper">{notification.title}</td>
                  <td className="max-w-[380px] text-[11.5px] text-muted">{notification.body}</td>
                  <td><span className="badge badge-neutral">{notification.type}</span></td>
                  <td className="text-[11.5px]">{notification.read ? <span className="text-emerald-300">Yes</span> : <span className="text-amber-300">No</span>}</td>
                  <td className="whitespace-nowrap text-[11px] text-faint">{formatDateTime(notification.created_at, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
