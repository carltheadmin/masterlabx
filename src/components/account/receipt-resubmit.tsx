"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, UploadCloud } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { formatBytes } from "@/lib/format";

const ACCEPTED = ["image/jpeg", "image/png", "application/pdf"];
const MAX_BYTES = 10 * 1024 * 1024;

export function ReceiptResubmit({
  orderId,
  currency,
  locale,
  token,
  defaultAmount,
}: {
  orderId: string;
  currency: "PHP" | "USD";
  locale: Locale;
  /** Private tracking token — lets a guest resubmit without an account. */
  token?: string;
  defaultAmount?: number;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState(false);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const selected = event.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ACCEPTED.includes(selected.type)) {
      setError(locale === "fil" ? "JPG, PNG, o PDF lamang ang tinatanggap." : "Only JPG, PNG, or PDF files are accepted.");
      setFile(null);
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError(locale === "fil" ? "Hanggang 10 MB lamang ang resibo." : "Receipts must be 10 MB or smaller.");
      setFile(null);
      event.target.value = "";
      return;
    }
    setFile(selected);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!file) {
      setError(locale === "fil" ? "Pumili ng file ng resibo." : "Choose a receipt file.");
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set("orderId", orderId);
    form.set("file", file);
    setPending(true);
    try {
      const response = await fetch("/api/orders/receipt", { method: "POST", body: form });
      const payload = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!response.ok) {
        setError(payload.error ?? t(locale, "common.error"));
        return;
      }
      setSuccess(payload.message ?? t(locale, "checkout.receiptSubmitted"));
      formRef.current?.reset();
      setFile(null);
      router.refresh();
    } catch {
      setError(t(locale, "common.error"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4" encType="multipart/form-data">
      {/* Guests have no session: the tracking token is what proves they own this order. */}
      {token && <input type="hidden" name="token" value={token} />}
      <div>
        <h3 className="text-[14px] text-white">
          {locale === "fil" ? "Magsumite ng resibo" : "Submit a receipt"}
        </h3>
        <p className="mt-1 text-[11.5px] leading-relaxed text-faint">{t(locale, "checkout.receiptHelp")}</p>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.08)] px-3 py-2 text-[12px] text-red-200">
          <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {success && (
        <p className="flex items-start gap-2 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.08)] px-3 py-2 text-[12px] text-emerald-200">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> {success}
        </p>
      )}

      <div className="grid-stack gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="resubmit-amount">
            {t(locale, "checkout.amountPaid")} ({currency})
          </label>
          <input id="resubmit-amount" name="amount" inputMode="decimal" required pattern="\d{1,7}(\.\d{1,2})?" className="field" placeholder="199" />
        </div>
        <div>
          <label className="label" htmlFor="resubmit-paidOn">
            {t(locale, "checkout.paidOn")}
          </label>
          <input id="resubmit-paidOn" name="paidOn" type="date" required max={today} defaultValue={today} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="resubmit-reference">
            {t(locale, "checkout.reference")} <span className="font-normal text-faint">({t(locale, "common.optional")})</span>
          </label>
          <input id="resubmit-reference" name="referenceId" maxLength={120} className="field" placeholder="e.g. 1234567890" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="resubmit-file">
          {t(locale, "checkout.receiptFile")}
        </label>
        <label
          htmlFor="resubmit-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong bg-ink-2 px-4 py-6 text-center transition-colors hover:border-purple-bright"
        >
          <UploadCloud size={19} className="text-purple-bright" />
          <span className="text-[12px] font-semibold text-white">{file ? file.name : locale === "fil" ? "Pumili ng file" : "Choose a file"}</span>
          <span className="text-[11px] text-faint">
            {file ? formatBytes(file.size) : "JPG · PNG · PDF · max 10 MB"}
          </span>
        </label>
        <input id="resubmit-file" type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={onFileChange} className="sr-only" />
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? (
          <>
            <Loader2 size={15} className="animate-spin" /> {t(locale, "common.loading")}
          </>
        ) : (
          t(locale, "checkout.submitReceipt")
        )}
      </button>
    </form>
  );
}
