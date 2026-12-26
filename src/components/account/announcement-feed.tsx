"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Megaphone } from "lucide-react";
import { markAllStoreAnnouncementsReadAction, markStoreAnnouncementReadAction } from "@/lib/actions/account";
import type { StoreAnnouncement } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { formatDateTime } from "@/lib/format";

export function AnnouncementFeed({ announcements, locale }: { announcements: StoreAnnouncement[]; locale: Locale }) {
  const [items, setItems] = useState(announcements);
  const [pending, startTransition] = useTransition();
  const unreadCount = items.filter((item) => !item.read_at).length;

  function markAllRead() {
    startTransition(async () => {
      const result = await markAllStoreAnnouncementsReadAction();
      if (result.ok) {
        const now = new Date().toISOString();
        setItems((current) => current.map((item) => item.read_at ? item : { ...item, read_at: now }));
      }
    });
  }

  return (
    <section className="mb-7" aria-labelledby="store-announcements-title">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><h2 id="store-announcements-title" className="flex items-center gap-2 text-[14px] font-semibold text-paper"><Megaphone size={15} className="text-orange-light" /> Store announcements</h2><p className="mt-1 text-[11.5px] text-faint">Public updates for the FlowSkill community. No personal order details are included.</p></div>{unreadCount > 0 && <button type="button" className="btn btn-secondary btn-sm" onClick={markAllRead} disabled={pending}>{pending ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Mark all read · {unreadCount}</button>}</div>
      {items.length ? <div className="space-y-2">{items.map((item) => <article key={item.id} className={`rounded-xl border p-4 ${item.read_at ? "border-line bg-card" : "border-line-strong bg-elevated"}`}><div className="flex items-start gap-3"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read_at ? "bg-line-strong" : "bg-orange-bright"}`} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="break-words text-[13px] font-semibold text-paper">{item.title}</h3><span className="badge badge-neutral">{item.category}</span></div><p className="mt-1 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-muted">{item.message}</p><div className="mt-2 flex items-center justify-between gap-2"><time className="text-[10.5px] text-faint">{formatDateTime(item.created_at, locale)}</time>{!item.read_at && <button type="button" disabled={pending} onClick={() => startTransition(async () => { const result = await markStoreAnnouncementReadAction(item.id); if (result.ok) setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: new Date().toISOString() } : entry)); })} className="text-[10.5px] font-semibold text-orange-light hover:text-paper">Mark as read</button>}</div></div></div></article>)}</div> : <div className="surface flex items-center gap-3 px-4 py-5 text-[12px] text-muted"><Megaphone size={15} className="text-faint" /> No community announcements yet.</div>}
    </section>
  );
}
