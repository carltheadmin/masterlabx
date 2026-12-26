import { Bell } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getMyNotifications, getStoreAnnouncements } from "@/lib/data";
import { t } from "@/lib/i18n";
import { formatDateTime } from "@/lib/format";
import { AnnouncementFeed } from "@/components/account/announcement-feed";
import { NotificationsPanel } from "@/components/account/notifications-panel";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();
  const [notifications, announcements] = await Promise.all([
    getMyNotifications(auth.user.id, 100),
    getStoreAnnouncements(auth.user.id, 100),
  ]);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] text-paper">{t(locale, "account.notifications")}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {unread > 0
              ? `${unread} ${t(locale, "account.unread")}`
              : locale === "fil"
                ? "Nabasa mo na ang lahat ng abiso."
                : "You are all caught up."}
          </p>
        </div>
        {unread > 0 && <NotificationsPanel locale={locale} mode="mark-all" />}
      </div>

      <AnnouncementFeed announcements={announcements} locale={locale} />

      {notifications.length === 0 ? (
        <div className="surface px-6 py-14 text-center">
          <Bell size={22} className="mx-auto text-orange-bright" />
          <h2 className="mt-3 text-[16px] text-paper">{t(locale, "account.noNotifications")}</h2>
          <p className="mt-1.5 text-[12.5px] text-muted">
            {locale === "fil" ? "Makakatanggap ka ng abiso tungkol sa order, bayad, at delivery." : "You will be notified about orders, payments, and delivery."}
          </p>
        </div>
      ) : (
        <NotificationsPanel locale={locale} mode="list" notifications={notifications.map((item) => ({
          id: item.id,
          title: locale === "fil" && item.title_fil ? item.title_fil : item.title,
          body: locale === "fil" && item.body_fil ? item.body_fil : item.body,
          type: item.type,
          read: item.read,
          link: item.link,
          createdAt: formatDateTime(item.created_at, locale),
        }))} />
      )}
    </div>
  );
}
