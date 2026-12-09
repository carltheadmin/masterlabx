"use client";

import { useActionState, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown, Copy, FileText, Loader2, Lock, Mail, Receipt, ShieldCheck, Upload, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";

type Method = {
  id: string;
  label: string;
  region: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  qrPath: string;
  instructions: string;
  currency: "PHP" | "USD";
};

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

export function GuestCheckoutForm({
  action,
  productId,
  methods,
  locale,
  isFree,
  priceLabel,
}: {
  action: (state: FormState | undefined, formData: FormData) => Promise<FormState>;
  productId: string;
  methods: Method[];
  locale: Locale;
  isFree: boolean;
  priceLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [selected, setSelected] = useState(methods[0]?.id ?? "");
  const [copied, setCopied] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const active = methods.find((method) => method.id === selected) ?? methods[0];

  async function copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  }

  function acceptFile(file: File | null) {
    setReceiptError("");
    if (!file) {
      setReceipt(null);
      setPreview(null);
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      setReceiptError(locale === "fil" ? "JPG, PNG, o PDF lang ang tinatanggap." : "Only JPG, PNG, or PDF receipts are accepted.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setReceiptError(locale === "fil" ? "Hanggang 10 MB lang ang resibo." : "Receipts must be 10 MB or smaller.");
      return;
    }
    setReceipt(file);
    setPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
  }

  const fieldError = (key: string) => state.errors?.[key];

  return (
    <form action={formAction} className="mt-5 space-y-5">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="paymentMethod" value={isFree ? "free" : selected} />

      {state.message && (
        <p
          className="flex items-start gap-2 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.08)] px-3.5 py-2.5 text-[12px] text-red-200"
          role="status"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" /> {state.message}
        </p>
      )}

      {/* 1 — who is ordering */}
      <fieldset className="panel p-4 sm:p-5">
        <legend className="sr-only">{locale === "fil" ? "Iyong detalye" : "Your details"}</legend>
        <SectionHeading step="1" title={locale === "fil" ? "Iyong detalye" : "Your details"} />
        <div className="mt-4 grid-stack gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
              {locale === "fil" ? "Buong pangalan" : "Full name"} <span className="text-purple-bright">*</span>
            </span>
            <input
              name="fullName"
              required
              autoComplete="name"
              placeholder={locale === "fil" ? "Juan Dela Cruz" : "Juan Dela Cruz"}
              className="field w-full"
              aria-invalid={Boolean(fieldError("fullName"))}
            />
            {fieldError("fullName") && <span className="mt-1 block text-[11px] text-red-300">{fieldError("fullName")}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
              Gmail <span className="text-purple-bright">*</span>
            </span>
            <input
              name="email"
              type="email"
              required
              inputMode="email"
              autoComplete="email"
              placeholder="you@gmail.com"
              className="field w-full"
              aria-invalid={Boolean(fieldError("email"))}
            />
            {fieldError("email") ? (
              <span className="mt-1 block text-[11px] text-red-300">{fieldError("email")}</span>
            ) : (
              <span className="mt-1 block text-[11px] text-faint">
                {locale === "fil" ? "Dito ipapadala ang produkto." : "Your product is delivered here."}
              </span>
            )}
          </label>
        </div>
        <p className="mt-3 flex items-start gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
          <Mail size={13} className="mt-0.5 shrink-0 text-purple-bright" />
          {locale === "fil"
            ? "Walang account na kailangan. Gagamitin lang namin ang Gmail mo para sa delivery at sa order na ito."
            : "No account needed. We only use your Gmail for delivery and this order."}
        </p>
      </fieldset>

      {/* 2 — how to pay */}
      {!isFree && (
        <fieldset className="panel p-4 sm:p-5">
          <legend className="sr-only">{locale === "fil" ? "Paraan ng pagbabayad" : "Payment method"}</legend>
          <SectionHeading step="2" title={t(locale, "checkout.method")} />

          <div className="mt-4 grid-stack gap-2 sm:grid-cols-2">
            {methods.map((method) => (
              <label
                key={method.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                  selected === method.id ? "border-purple-bright bg-[rgba(112,40,232,0.1)]" : "border-line bg-ink-2 hover:border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethodChoice"
                  value={method.id}
                  checked={selected === method.id}
                  onChange={() => setSelected(method.id)}
                  className="h-4 w-4 accent-[#7028E8]"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-white">{method.label}</span>
                  <span className="block text-[10.5px] uppercase tracking-wider text-faint">
                    {method.region === "PH" ? "Philippines" : "International"} · {method.currency}
                  </span>
                </span>
                {selected === method.id && <Check size={15} className="shrink-0 text-lilac" />}
              </label>
            ))}
          </div>

          {active && (
            <div className="mt-4 rounded-xl border border-line bg-[#0a0810] p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{t(locale, "checkout.instructions")}</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{active.instructions}</p>

              <div className="mt-3 grid-stack gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-elevated px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-faint">{locale === "fil" ? "Pangalan ng account" : "Account name"}</p>
                  <p className="mt-0.5 break-all text-[12.5px] font-semibold text-white">{active.accountName}</p>
                </div>
                <div className="rounded-lg border border-line bg-elevated px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-faint">{locale === "fil" ? "Account number" : "Account number"}</p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="break-all text-[12.5px] font-semibold text-white">{active.accountNumber || "—"}</p>
                    {active.accountNumber && (
                      <button
                        type="button"
                        onClick={() => copy(active.accountNumber, "number")}
                        className="shrink-0 rounded-md p-1 text-faint hover:text-white"
                        aria-label={t(locale, "common.copy")}
                      >
                        {copied === "number" ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {active.qrPath && (
                <details className="group mt-3 rounded-lg border border-line bg-elevated">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-[12px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                    {locale === "fil" ? "Ipakita ang payment QR" : "Show payment QR"}
                    <ChevronDown size={14} className="text-faint transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-line p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={active.qrPath} alt={`${active.label} payment QR`} className="mx-auto max-h-[360px] w-auto rounded-lg" />
                    <p className="mt-2 text-center text-[10.5px] text-faint">
                      {locale === "fil" ? "I-scan gamit ang iyong payment app." : "Scan with your payment app."}
                    </p>
                  </div>
                </details>
              )}
            </div>
          )}
        </fieldset>
      )}

      {/* 3 — proof of payment */}
      {!isFree && (
        <fieldset className="panel p-4 sm:p-5">
          <legend className="sr-only">{t(locale, "checkout.receiptTitle")}</legend>
          <SectionHeading step={isFree ? "2" : "3"} title={t(locale, "checkout.receiptTitle")} required />
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-faint">{t(locale, "checkout.receiptHelp")}</p>

          <input
            ref={inputRef}
            type="file"
            name="receipt"
            accept="image/jpeg,image/png,application/pdf"
            className="sr-only"
            onChange={(event) => acceptFile(event.target.files?.[0] ?? null)}
          />

          {!receipt ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center transition-colors ${
                receiptError ? "border-red-400/50 bg-red-500/[0.04]" : "border-line-strong bg-ink-2 hover:border-purple-bright/60"
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated">
                <Upload size={16} className="text-purple-bright" />
              </span>
              <span className="text-[12.5px] font-semibold text-white">
                {locale === "fil" ? "I-upload ang screenshot ng resibo" : "Upload your payment screenshot"}
              </span>
              <span className="text-[11px] text-faint">JPG · PNG · PDF — max 10 MB</span>
            </button>
          ) : (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.06)] p-3">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Receipt preview" className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-line bg-ink-2">
                  <FileText size={18} className="text-emerald-300" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-white">{receipt.name}</p>
                <p className="text-[11px] text-emerald-200/80">
                  {(receipt.size / 1024 / 1024).toFixed(2)} MB ·{" "}
                  {locale === "fil" ? "handa nang isumite" : "ready to submit"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  acceptFile(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="shrink-0 rounded-md p-1.5 text-faint hover:text-white"
                aria-label={locale === "fil" ? "Alisin" : "Remove"}
              >
                <X size={15} />
              </button>
            </div>
          )}
          {(receiptError || fieldError("receipt")) && (
            <p className="mt-2 text-[11px] text-red-300">{receiptError || fieldError("receipt")}</p>
          )}

          <div className="mt-4 grid-stack gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
                {t(locale, "checkout.amountPaid")}
              </span>
              <input
                name="amount"
                inputMode="decimal"
                placeholder={priceLabel.replace(/[^0-9.]/g, "")}
                className="field w-full"
                aria-invalid={Boolean(fieldError("amount"))}
              />
              {fieldError("amount") && <span className="mt-1 block text-[11px] text-red-300">{fieldError("amount")}</span>}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
                {t(locale, "checkout.paidOn")}
              </span>
              <input
                name="paidOn"
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                defaultValue={new Date().toISOString().slice(0, 10)}
                className="field w-full"
                aria-invalid={Boolean(fieldError("paidOn"))}
              />
              {fieldError("paidOn") && <span className="mt-1 block text-[11px] text-red-300">{fieldError("paidOn")}</span>}
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">
                {t(locale, "checkout.reference")}{" "}
                <span className="normal-case tracking-normal text-faint/70">({locale === "fil" ? "opsyonal" : "optional"})</span>
              </span>
              <input name="referenceId" placeholder="e.g. 0123456789012" className="field w-full" />
            </label>
          </div>
        </fieldset>
      )}

      {/* 4 — review + submit */}
      <fieldset className="panel p-4 sm:p-5">
        <legend className="sr-only">{locale === "fil" ? "Repasuhin ang order" : "Review your order"}</legend>
        <SectionHeading step={isFree ? "2" : "4"} title={locale === "fil" ? "Repasuhin at i-order" : "Review and order"} />

        <dl className="mt-4 space-y-2 rounded-xl border border-line bg-ink-2 p-3.5 text-[12px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-faint">{t(locale, "common.total")}</dt>
            <dd className="font-[family-name:var(--font-display)] text-[18px] font-bold tracking-[-0.02em] text-white">{priceLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <dt className="text-faint">{locale === "fil" ? "Pagbabayad" : "Payment"}</dt>
            <dd className="text-right font-semibold text-white">{isFree ? (locale === "fil" ? "Libre" : "Free") : active?.label ?? "—"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <dt className="text-faint">{locale === "fil" ? "Resibo" : "Receipt"}</dt>
            <dd className={`flex items-center gap-1.5 font-semibold ${receipt ? "text-emerald-300" : isFree ? "text-faint" : "text-amber-300"}`}>
              <Receipt size={12} />
              {isFree
                ? locale === "fil" ? "Hindi kailangan" : "Not required"
                : receipt
                  ? locale === "fil" ? "Nakalakip" : "Attached"
                  : locale === "fil" ? "Kailangan" : "Required"}
            </dd>
          </div>
        </dl>

        <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-ink-2 px-3.5 py-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#7028E8]"
          />
          <span className="text-[11.5px] leading-relaxed text-muted">
            {locale === "fil"
              ? "Totoo ang aking resibo at nauunawaan kong manu-manong sinusuri ng admin ang bawat bayad."
              : "This receipt is genuine, and I understand every payment is verified by hand before delivery."}
          </span>
        </label>

        <button
          type="submit"
          className="btn btn-primary btn-lg mt-4 w-full"
          disabled={pending || !agreed || (!isFree && !receipt)}
        >
          {pending ? (
            <>
              <Loader2 size={16} className="animate-spin" /> {locale === "fil" ? "Isinusumite…" : "Placing your order…"}
            </>
          ) : (
            <>
              <Lock size={15} /> {locale === "fil" ? "Magpatuloy sa order" : "Proceed to order"}
            </>
          )}
        </button>
        {!isFree && !receipt && (
          <p className="mt-2 text-center text-[10.5px] text-amber-300/90">
            {locale === "fil" ? "I-upload ang resibo para makapagpatuloy." : "Upload your receipt to continue."}
          </p>
        )}
        <p className="mt-2.5 flex items-start justify-center gap-1.5 text-center text-[10.5px] leading-relaxed text-faint">
          <ShieldCheck size={12} className="mt-0.5 shrink-0" />
          {locale === "fil"
            ? "Pribado ang resibo. Walang awtomatikong pag-apruba."
            : "Your receipt stays private. Nothing is auto-approved."}
        </p>
      </fieldset>
    </form>
  );
}

function SectionHeading({ step, title, required }: { step: string; title: string; required?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong bg-elevated text-[11px] font-bold text-lilac">
        {step}
      </span>
      <h2 className="text-[14px] tracking-[-0.02em] text-white">
        {title} {required && <span className="text-purple-bright">*</span>}
      </h2>
    </div>
  );
}
