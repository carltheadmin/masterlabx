"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, Mail, ShieldCheck, XCircle } from "lucide-react";
import { approvePaymentAction, declineReceiptAction, markDeliveredAction } from "@/lib/actions/admin-orders";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";

export function ApproveRejectControls({
  orderId,
  receiptId,
  canReview,
  trackingUrl,
}: {
  orderId: string;
  receiptId: string | null;
  canReview: boolean;
  trackingUrl?: string | null;
}) {
  const [mode, setMode] = useState<"idle" | "approve" | "decline">("idle");
  const [approveState, approveAction, approvePending] = useActionState(
    approvePaymentAction as (s: FormState | undefined, f: FormData) => Promise<FormState>,
    initialState
  );
  const [declineState, declineAction, declinePending] = useActionState(
    declineReceiptAction as (s: FormState | undefined, f: FormData) => Promise<FormState>,
    initialState
  );

  if (!canReview) {
    return (
      <p className="rounded-lg border border-line bg-ink-2 px-3 py-2.5 text-[11.5px] leading-relaxed text-faint">
        This order is already decided. Review controls appear while an order is waiting for a decision.
      </p>
    );
  }

  if (mode === "idle") {
    return (
      <div className="space-y-2.5">
        <button type="button" onClick={() => setMode("approve")} className="btn btn-primary btn-sm w-full">
          <ShieldCheck size={13} /> Approve payment…
        </button>
        <button type="button" onClick={() => setMode("decline")} className="btn btn-danger btn-sm w-full">
          <XCircle size={13} /> Decline receipt…
        </button>
        <p className="text-center text-[10.5px] leading-relaxed text-faint">
          Both actions ask for the message the customer will read first. Nothing is sent automatically.
        </p>
      </div>
    );
  }

  if (mode === "approve") {
    return (
      <form action={approveAction} className="rounded-xl border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.05)] p-3">
        <input type="hidden" name="orderId" value={orderId} />
        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-emerald-200">
          <ShieldCheck size={13} /> Approve this payment
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Write the message the customer sees on their tracking page — for example where you sent the product, or what to look
          for in Gmail.
        </p>
        <label className="label mt-2.5" htmlFor="approve-message">
          Message to the customer *
        </label>
        <textarea
          id="approve-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          defaultValue={
            `Payment verified. I have sent ${"the product"} and its bonuses to your Gmail. Please check Inbox, Spam, and Promotions.`
          }
          className="field min-h-[110px]! text-[12px]"
        />
        {approveState.message && (
          <p className={`mt-2 flex items-start gap-1.5 text-[11.5px] ${approveState.ok ? "text-emerald-300" : "text-red-300"}`} role="status">
            <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {approveState.message}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary btn-sm" disabled={approvePending}>
            {approvePending ? <Loader2 size={12} className="animate-spin" /> : <ShieldCheck size={12} />} Approve &amp; save message
          </button>
          <button type="button" onClick={() => setMode("idle")} className="btn btn-ghost btn-sm">
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <form action={declineAction} className="rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.05)] p-3">
      <input type="hidden" name="orderId" value={orderId} />
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-red-200">
        <XCircle size={13} /> Decline this receipt
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        The customer sees your reason on their tracking page and can upload a corrected receipt.
      </p>
      <label className="label mt-2.5" htmlFor="reason">
        Reason shown to the customer *
      </label>
      <textarea
        id="reason"
        name="reason"
        required
        minLength={10}
        maxLength={2000}
        className="field min-h-[100px]! text-[12px]"
        placeholder="e.g. The amount received does not match the order total. Please resubmit the correct receipt."
      />
      {declineState.message && (
        <p className={`mt-2 flex items-start gap-1.5 text-[11.5px] ${declineState.ok ? "text-emerald-300" : "text-red-300"}`} role="status">
          <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {declineState.message}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="submit" className="btn btn-danger btn-sm" disabled={declinePending}>
          {declinePending ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />} Decline &amp; request resubmission
        </button>
        <button type="button" onClick={() => setMode("idle")} className="btn btn-ghost btn-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function DeliveryConfirmation({
  orderId,
  status,
  customerEmail,
  alreadyDeliveredAt,
}: {
  orderId: string;
  status: string;
  customerEmail: string;
  alreadyDeliveredAt: string | null;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [state, formAction, pending] = useActionState(markDeliveredAction as (s: FormState | undefined, f: FormData) => Promise<FormState>, initialState);

  if (status === "delivered") {
    return (
      <div className="rounded-xl border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] p-4">
        <p className="flex items-center gap-2 text-[12.5px] font-semibold text-emerald-200">
          <CheckCircle2 size={14} /> Delivered
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-emerald-100/80">
          Marked delivered{alreadyDeliveredAt ? ` on ${new Date(alreadyDeliveredAt).toLocaleString()}` : ""}. The customer was notified to check Inbox, Spam, and Promotions.
        </p>
      </div>
    );
  }

  if (status !== "verified") {
    return (
      <div className="rounded-xl border border-line bg-ink-2 p-4">
        <p className="text-[12.5px] font-semibold text-white">Delivery is locked</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-faint">
          Approve the payment first. The delivery confirmation only unlocks after a receipt is verified.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="rounded-xl border border-[rgba(255,121,0,0.32)] bg-[rgba(255,121,0,0.06)] p-4">
      <input type="hidden" name="orderId" value={orderId} />
      <p className="flex items-center gap-2 text-[12.5px] font-semibold text-white">
        <Mail size={14} className="text-orange-light" /> Manual Gmail delivery
      </p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
        Send the Claude Skill, bonus Masterprompt, and full video guide from <strong className="text-white">official.masterlabx@gmail.com</strong> to{" "}
        <strong className="break-all text-white">{customerEmail}</strong>. The website does not send private links automatically.
      </p>
      <a
        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(customerEmail)}&su=${encodeURIComponent("Your KitHaus order")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-secondary btn-sm mt-3"
      >
        <ExternalLink size={12} /> Open Gmail compose
      </a>

      <label className="mt-4 flex items-start gap-2.5 rounded-lg border border-line-strong bg-[#151515] px-3 py-2.5 text-[11.5px] leading-relaxed text-muted">
        <input
          type="checkbox"
          name="confirmed"
          value="on"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF7900]"
          required
        />
        <span>
          I confirm that I have successfully sent the purchased product and its included bonuses to the customer&apos;s registered Gmail address.
        </span>
      </label>

      <div className="mt-3">
        <label className="label" htmlFor="deliveryNote">Delivery note (optional, internal)</label>
        <input id="deliveryNote" name="deliveryNote" maxLength={1000} className="field" placeholder="e.g. Sent at 3:40 PM with skill + masterprompt + video" />
      </div>

      {state.message && (
        <p className={`mt-2 flex items-start gap-1.5 text-[11.5px] ${state.ok ? "text-emerald-300" : "text-red-300"}`} role="status">
          <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {state.message}
        </p>
      )}

      <button type="submit" className="btn btn-primary btn-sm mt-3 w-full" disabled={!confirmed || pending}>
        {pending ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Approve &amp; Mark as Delivered
      </button>
      <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
        The order, customer, product, admin, and delivery timestamp are recorded in the order history and activity log.
      </p>
    </form>
  );
}
