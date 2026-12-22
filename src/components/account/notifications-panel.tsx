"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Bell, Check, Loader2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/lib/actions/account";

type Item = { id: string; title: string; body: string; type: string; read: boolean; link: string | null; createdAt: string };

export function NotificationsPanel({
  locale,
  mode,
  notifications = [],
}: {
  locale: Locale;
  mode: "mark-all" | "list";
  notifications?: Item[];
}) {
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState(notifications);

  if (mode === "mark-all") {
    return (
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        disabled={pending}
        onClick={() => startTransition(async () => {
          await markAllNotificationsReadAction();
        })}
      >
        {pending ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} {t(locale, "account.markAllRead")}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className={`rounded-xl border px-4 py-3.5 transition-colors ${
            item.read ? "border-line bg-card" : "border-line-strong bg-elevated"
          }`}
        >
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.read ? "bg-elevated text-faint" : "bg-[rgba(184,148,62,0.16)] text-orange-light"}`}>
              <Bell size={13} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[13px] font-semibold text-paper">{item.title}</p>
                {!item.read && <span className="h-1.5 w-1.5 rounded-full bg-orange-bright" aria-label="unread" />}
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-faint">
                <span>{item.createdAt}</span>
                {item.link && (
                  <Link href={item.link} className="text-orange-light hover:text-paper">
                    {locale === "fil" ? "Tingnan" : "View"}
                  </Link>
                )}
                {!item.read && (
                  <button
                    type="button"
                    className="text-faint hover:text-paper"
                    onClick={() => startTransition(async () => {
                      await markNotificationReadAction(item.id);
                      setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)));
                    })}
                  >
                    {locale === "fil" ? "Markahan na nabasa" : "Mark as read"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
      {pending && <p className="sr-only" aria-live="polite">Saving…</p>}
    </div>
  );
}
