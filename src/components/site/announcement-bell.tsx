"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Bell, Check, ChevronRight, Loader2, Megaphone } from "lucide-react";
import { markStoreAnnouncementReadAction } from "@/lib/actions/account";
import type { StoreAnnouncement } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { formatDateTime } from "@/lib/format";

export function AnnouncementBell({ announcements, locale }: { announcements: StoreAnnouncement[]; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(announcements);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const unreadCount = items.filter((item) => !item.read_at).length;

  function markRead(id: string) {
    setPendingId(id);
    startTransition(async () => {
      const result = await markStoreAnnouncementReadAction(id);
      if (result.ok) setItems((current) => current.map((item) => item.id === id ? { ...item, read_at: new Date().toISOString() } : item));
      setPendingId(null);
    });
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="store-announcement-popover" aria-label={unreadCount ? `${unreadCount} unread store announcements` : "Store announcements"} className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-ink-2 text-muted transition-colors hover:border-line-strong hover:text-paper">
        <Bell size={16} />
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border border-ink bg-orange px-1 text-[9px] font-bold leading-none text-ink" aria-hidden>{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && <div id="store-announcement-popover" className="absolute right-0 top-[calc(100%+10px)] z-[70] w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-line-strong bg-card shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between border-b border-line bg-ink-2 px-4 py-3"><div><p className="flex items-center gap-2 text-[12.5px] font-semibold text-paper"><Megaphone size={13} className="text-orange-light" /> Store announcements</p><p className="mt-0.5 text-[10px] text-faint">{unreadCount ? `${unreadCount} unread` : "You're all caught up"}</p></div><button type="button" onClick={() => setOpen(false)} className="text-[10.5px] text-faint hover:text-paper">Close</button></div>
        <div className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
          {items.length ? items.slice(0, 6).map((item) => <article key={item.id} className={`rounded-xl px-3 py-3 ${item.read_at ? "" : "bg-orange/[0.055]"}`}><div className="flex items-start gap-2"><span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${item.read_at ? "bg-line-strong" : "bg-orange-bright"}`} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-1.5"><span className="badge badge-neutral">{item.category}</span><span className="text-[9.5px] text-faint">{formatDateTime(item.created_at, locale)}</span></div><h3 className="mt-1.5 break-words text-[12px] font-semibold text-paper">{item.title}</h3><p className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-muted">{item.message}</p>{!item.read_at && <button type="button" disabled={isPending} onClick={() => markRead(item.id)} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-orange-light hover:text-paper">{isPending && pendingId === item.id ? <Loader2 size={10} className="animate-spin" /> : <Check size={10} />} Mark as read</button>}</div></div></article>) : <div className="px-4 py-8 text-center"><Megaphone size={18} className="mx-auto text-faint" /><p className="mt-2 text-[11.5px] text-muted">No store announcements yet.</p></div>}
        </div>
        <Link href="/account/notifications" onClick={() => setOpen(false)} className="flex items-center justify-between border-t border-line bg-ink-2 px-4 py-3 text-[11px] font-semibold text-orange-light hover:text-paper">All notifications <ChevronRight size={13} /></Link>
      </div>}
    </div>
  );
}
