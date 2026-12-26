"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, Mail, ShieldCheck, XCircle } from "lucide-react";
import { approvePaymentAction, declineReceiptAction, sendOrderDeliveryAction } from "@/lib/actions/admin-orders";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import type { OrderDelivery } from "@/lib/types";

export function ApproveRejectControls({
  orderId,
  receiptId,
  canReview,
}: {
  orderId: string;
  receiptId: string | null;
  canReview: boolean;
  trackingUrl?: string | null;
}) {
  const [mode, setMode] = useState<"idle" | "decline">("idle");
  const [approveState, approveAction, approvePending] = useActionState(
    approvePaymentAction as (s: FormState | undefined, f: FormData) => Promise<FormState>,
    initialState,
  );
  const [declineState, declineAction, declinePending] = useActionState(
    declineReceiptAction as (s: FormState | undefined, f: FormData) => Promise<FormState>,
    initialState,
  );

  if (!canReview) {
    return <p className="rounded-lg border border-line bg-ink-2 px-3 py-2.5 text-[11.5px] leading-relaxed text-faint">Payment review is complete. Delivery can be managed below.</p>;
  }

  if (mode === "idle") {
    return (
      <div className="space-y-2.5">
        <form action={approveAction}>
          <input type="hidden" name="orderId" value={orderId} />
          <button type="submit" className="btn btn-primary btn-sm w-full" disabled={approvePending}>
            {approvePending ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />} Approve payment
          </button>
        </form>
        {approveState.message && <p className={`text-[11.5px] ${approveState.ok ? "text-emerald-300" : "text-red-300"}`} role="status">{approveState.message}</p>}
        <button type="button" onClick={() => setMode("decline")} className="btn btn-danger btn-sm w-full">
          <XCircle size={13} /> Decline receipt…
        </button>
        <p className="text-center text-[10.5px] leading-relaxed text-faint">Approval unlocks the delivery composer. Nothing is delivered until you send it.</p>
      </div>
    );
  }

  return (
    <form action={declineAction} className="rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.05)] p-3">
      <input type="hidden" name="orderId" value={orderId} />
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-red-300"><XCircle size={13} /> Decline this receipt</p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">The customer sees your reason on their tracking page and can upload a corrected receipt.</p>
      <label className="label mt-2.5" htmlFor="reason">Reason shown to the customer *</label>
      <textarea id="reason" name="reason" required minLength={10} maxLength={2000} className="field min-h-[100px]! text-[12px]" placeholder="Explain what needs to be corrected." />
      {declineState.message && <p className={`mt-2 flex items-start gap-1.5 text-[11.5px] ${declineState.ok ? "text-emerald-300" : "text-red-300"}`} role="status"><AlertTriangle size={12} className="mt-0.5 shrink-0" /> {declineState.message}</p>}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="submit" className="btn btn-danger btn-sm" disabled={declinePending}>{declinePending ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />} Decline &amp; request resubmission</button>
        <button type="button" onClick={() => setMode("idle")} className="btn btn-ghost btn-sm">Cancel</button>
      </div>
    </form>
  );
}

function isDriveFolderUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "drive.google.com" && /^\/drive\/folders\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

export function DeliveryComposer({
  orderId,
  status,
  delivery,
  customerEmail,
  productName,
  requestKey,
}: {
  orderId: string;
  status: string;
  delivery: OrderDelivery | null;
  customerEmail: string;
  productName: string;
  requestKey: string;
}) {
  const [message, setMessage] = useState(delivery?.message ?? "Your FlowSkill order is ready. Use the download folder below to access your files.");
  const [driveUrl, setDriveUrl] = useState(delivery?.drive_folder_url ?? "");
  const [links, setLinks] = useState((delivery?.additional_links ?? []).map((item) => `${item.label} | ${item.url}`).join("\n"));
  const [state, formAction, pending] = useActionState(
    sendOrderDeliveryAction as (s: FormState | undefined, f: FormData) => Promise<FormState>,
    initialState,
  );
  const alreadySent = delivery?.email_status === "sent" && status === "delivered";
  const canCompose = ["verified", "delivered"].includes(status);
  const safeFolderUrl = isDriveFolderUrl(driveUrl.trim());
  const previewLinks = links.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const split = line.indexOf("|");
    if (split < 1) return null;
    const label = line.slice(0, split).trim();
    const url = line.slice(split + 1).trim();
    try {
      if (new URL(url).protocol !== "https:" || !label) return null;
      return { label, url };
    } catch {
      return null;
    }
  }).filter((item): item is { label: string; url: string } => Boolean(item));
  const gmailBody = [
    message.trim(),
    "",
    "Download folder:",
    driveUrl.trim(),
    ...previewLinks.map((link) => `${link.label}: ${link.url}`),
  ].join("\n");
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(customerEmail)}&su=${encodeURIComponent(`Your FlowSkill order: ${productName}`)}&body=${encodeURIComponent(gmailBody)}`;

  if (!canCompose) {
    return (
      <div className="rounded-xl border border-line bg-ink-2 p-4">
        <p className="flex items-center gap-2 text-[12.5px] font-semibold text-paper"><Mail size={14} className="text-orange-light" /> Delivery is locked</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-faint">Approve the payment first. Delivery content stays private until payment is approved and an email is sent.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-[rgba(184,148,62,0.32)] bg-[rgba(184,148,62,0.06)] p-4">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="resend" value={alreadySent ? "on" : ""} />
      <p className="flex items-center gap-2 text-[12.5px] font-semibold text-paper"><Mail size={14} className="text-orange-light" /> {alreadySent ? "Edit or resend delivery" : "Prepare digital delivery"}</p>
      <p className="mt-1 break-all text-[11px] leading-relaxed text-muted">To <strong className="text-paper">{customerEmail}</strong> · {productName}</p>

      <label className="label mt-4" htmlFor="delivery-message">Custom delivery message *</label>
      <textarea id="delivery-message" name="message" required minLength={10} maxLength={4000} value={message} onChange={(event) => setMessage(event.target.value)} className="field min-h-[110px]! text-[12px]" />

      <label className="label mt-3" htmlFor="drive-folder">Google Drive folder URL *</label>
      <input id="drive-folder" name="driveFolderUrl" required type="url" value={driveUrl} onChange={(event) => setDriveUrl(event.target.value)} className="field text-[12px]" placeholder="https://drive.google.com/drive/folders/..." />

      <label className="label mt-3" htmlFor="additional-links">Additional links <span className="font-normal normal-case tracking-normal text-faint">(optional, one per line: Label | URL)</span></label>
      <textarea id="additional-links" name="additionalLinks" value={links} onChange={(event) => setLinks(event.target.value)} maxLength={5000} className="field min-h-[78px]! text-[11.5px]" placeholder="Video tutorial | https://..." />

      <section className="mt-4 rounded-xl border border-line bg-ink-2 p-3.5" aria-label="Customer email preview">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-orange-light">Customer email preview</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-paper">{message || "Your delivery message will appear here."}</p>
        <p className="mt-3 text-[10.5px] text-faint">Download folder</p>
        {safeFolderUrl ? (
          <a href={driveUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1.5 break-all text-[11.5px] font-semibold text-orange-light underline underline-offset-2"><ExternalLink size={11} className="shrink-0" /> {driveUrl}</a>
        ) : <p className="mt-1 text-[11px] text-faint">Enter a valid Google Drive folder URL to preview the link.</p>}
        {previewLinks.length > 0 && <ul className="mt-2 space-y-1">{previewLinks.map((link, index) => <li key={`${link.url}-${index}`}><a href={link.url} target="_blank" rel="noopener noreferrer" className="break-all text-[11px] text-orange-light underline underline-offset-2">{link.label}</a></li>)}</ul>}
      </section>

      {delivery?.email_status === "failed" && <p className="mt-3 rounded-lg border border-red-400/25 bg-red-400/5 px-3 py-2 text-[11px] text-red-200">The last automatic email attempt failed. Your saved delivery information is retained; use Gmail below or retry after the sender is configured.</p>}
      {state.message && <p className={`mt-3 flex items-start gap-1.5 text-[11.5px] ${state.ok ? "text-emerald-300" : "text-red-300"}`} role="status"><AlertTriangle size={12} className="mt-0.5 shrink-0" /> {state.message}</p>}
      <a href={safeFolderUrl ? gmailComposeUrl : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!safeFolderUrl} className={`btn btn-secondary btn-sm mt-4 w-full ${!safeFolderUrl ? "pointer-events-none opacity-50" : ""}`}>
        <ExternalLink size={12} /> Open prefilled Gmail email
      </a>
      <button type="submit" className="btn btn-primary btn-sm mt-2 w-full" disabled={pending || !safeFolderUrl}>
        {pending ? <Loader2 size={12} className="animate-spin" /> : alreadySent ? <Mail size={12} /> : <CheckCircle2 size={12} />}
        {pending ? "Sending…" : alreadySent ? "Save updates & resend delivery" : delivery?.email_status === "failed" ? "Retry delivery email" : "Send Delivery Email"}
      </button>
      <button type="submit" name="manualDelivery" value="yes" className="btn btn-secondary btn-sm mt-2 w-full" disabled={pending || !safeFolderUrl}>
        {pending ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
        I sent this through Gmail — mark Delivered
      </button>
      <p className="mt-2 text-[10.5px] leading-relaxed text-faint">Open the prefilled Gmail email, check the recipient and included links, then send it. Return here and confirm it was sent to mark the order Delivered. The email must be sent before confirming.</p>
    </form>
  );
}
