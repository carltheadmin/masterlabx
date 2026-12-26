"use client";

import { useActionState, useEffect, useState } from "react";
import { Bell, Loader2, Send, Sparkles } from "lucide-react";
import { initialState } from "@/components/ui/form";
import { sendStoreAnnouncementAction } from "@/lib/actions/admin-announcements";
import type { FormState } from "@/lib/actions/auth";

export function AnnouncementSender({ initialRequestKey }: { initialRequestKey: string }) {
  const [requestKey, setRequestKey] = useState(initialRequestKey);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("General");
  const [state, formAction, pending] = useActionState(
    sendStoreAnnouncementAction as (previous: FormState | undefined, formData: FormData) => Promise<FormState>,
    initialState,
  );

  useEffect(() => {
    if (state.ok) {
      setRequestKey(crypto.randomUUID());
      setTitle("");
      setMessage("");
      setCategory("General");
    }
  }, [state]);

  return (
    <form action={formAction} className="grid-stack gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <input type="hidden" name="requestKey" value={requestKey} />
      <div className="card p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-paper"><Bell size={15} className="text-orange-light" /> New community announcement</h2>
        <p className="mt-1 text-[11.5px] leading-relaxed text-faint">This is a public store announcement for registered customers. It never contains recipient names, email addresses, or order details.</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="announcement-title">Title *</label>
            <input id="announcement-title" name="title" required minLength={3} maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} className="field" placeholder="A short, clear headline" />
          </div>
          <div>
            <label className="label" htmlFor="announcement-category">Category</label>
            <select id="announcement-category" name="category" value={category} onChange={(event) => setCategory(event.target.value)} className="field">
              <option>General</option><option>Store update</option><option>New release</option><option>Maintenance</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="announcement-message">Message *</label>
            <textarea id="announcement-message" name="message" required minLength={10} maxLength={4000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} className="field min-h-[150px]!" placeholder="Share an update with the FlowSkill customer community." />
            <p className="mt-1 text-right text-[10px] text-faint">{message.length}/4000</p>
          </div>
          {state.message && <p className={`rounded-lg border px-3 py-2 text-[11.5px] ${state.ok ? "border-emerald-400/25 bg-emerald-400/5 text-emerald-300" : "border-red-400/25 bg-red-400/5 text-red-300"}`} role="status">{state.message}</p>}
          <button type="submit" className="btn btn-primary btn-sm w-full sm:w-auto" disabled={pending || title.trim().length < 3 || message.trim().length < 10}>
            {pending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />} Send to All Customers
          </button>
        </div>
      </div>

      <aside className="card h-fit p-4 sm:p-5" aria-label="Announcement preview">
        <p className="eyebrow text-[9px]">Live preview</p>
        <div className="mt-3 rounded-xl border border-line bg-ink-2 p-4">
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange/25 bg-orange/10 text-orange-light"><Sparkles size={14} /></span>
            <div className="min-w-0 flex-1">
              <span className="badge badge-neutral">{category}</span>
              <h3 className="mt-2 break-words text-[13px] font-semibold text-paper">{title || "Announcement title"}</h3>
              <p className="mt-1.5 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-muted">{message || "Your announcement message will appear here in the customer notification bell."}</p>
              <p className="mt-3 text-[10px] text-faint">Visible to registered customers · no customer identities shown</p>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
