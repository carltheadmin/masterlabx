"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Check, ChevronDown, Copy, Loader2, Lock } from "lucide-react";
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

export function CheckoutForm({
  action,
  productId,
  methods,
  locale,
}: {
  action: (state: FormState | undefined, formData: FormData) => Promise<FormState>;
  productId: string;
  methods: Method[];
  locale: Locale;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [selected, setSelected] = useState(methods[0]?.id ?? "");
  const [copied, setCopied] = useState("");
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

  return (
    <form action={formAction} className="mt-4">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="paymentMethod" value={selected} />

      {state.message && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.08)] px-3.5 py-2.5 text-[12px] text-red-200" role="status">
          <AlertCircle size={14} className="mt-0.5 shrink-0" /> {state.message}
        </p>
      )}

      <div className="grid-stack gap-2 sm:grid-cols-2">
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
            <span className="flex-1">
              <span className="block text-[13px] font-semibold text-white">{method.label}</span>
              <span className="block text-[10.5px] uppercase tracking-wider text-faint">
                {method.region === "PH" ? "Philippines" : "International"} · {method.currency}
              </span>
            </span>
            {selected === method.id && <Check size={15} className="text-lilac" />}
          </label>
        ))}
      </div>

      {active && (
        <div className="mt-4 rounded-xl border border-line bg-[#0a0810] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{t(locale, "checkout.instructions")}</p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{active.instructions}</p>

          <div className="grid-stack mt-3 gap-2 sm:grid-cols-2">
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

          <p className="mt-3 text-[11px] leading-relaxed text-faint">
            {locale === "fil"
              ? "Pagkatapos magbayad, isumite ang resibo sa susunod na page. Manu-manong sinusuri ang resibo — walang awtomatikong pag-apruba."
              : "After paying, submit your receipt on the next page. Receipts are reviewed manually — nothing is auto-approved."}
          </p>
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg mt-5 w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 size={16} className="animate-spin" /> {locale === "fil" ? "Ginagawa ang order…" : "Creating order…"}
          </>
        ) : (
          <>
            <Lock size={15} /> {t(locale, "checkout.createOrder")}
          </>
        )}
      </button>
    </form>
  );
}
