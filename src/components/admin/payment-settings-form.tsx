"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, Loader2, Save } from "lucide-react";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { savePaymentsAction } from "@/lib/actions/admin-settings";
import type { PaymentSettings } from "@/lib/types";

export function PaymentSettingsForm({ settings, configuredSecret }: { settings: PaymentSettings; configuredSecret: boolean }) {
  const [state, formAction, pending] = useActionState(savePaymentsAction as (s: FormState | undefined, f: FormData) => Promise<FormState>, initialState);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(settings.methods.map((method) => [method.id, method.enabled]))
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <p role="status" className={`rounded-lg border px-3 py-2 text-[12px] ${state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-200" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-200"}`}>
          {state.message}
        </p>
      )}

      {settings.methods.map((method) => (
        <section key={method.id} className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {method.qrPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={method.qrPath} alt="" className="h-10 w-10 rounded-lg border border-line object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-ink-2 text-[9px] font-bold text-faint">N/A</div>
              )}
              <div>
                <p className="text-[13.5px] font-semibold text-white">{method.label}</p>
                <p className="text-[10.5px] uppercase tracking-wider text-faint">{method.region === "PH" ? "Philippines · PHP" : "International · USD"}</p>
              </div>
            </div>
            <label className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11.5px] font-semibold text-muted">
              <input
                type="checkbox"
                name={`${method.id}_enabled`}
                checked={enabled[method.id]}
                onChange={(event) => setEnabled((current) => ({ ...current, [method.id]: event.target.checked }))}
                className="h-4 w-4 accent-[#7028E8]"
              />
              {enabled[method.id] ? "Enabled at checkout" : "Hidden at checkout"}
            </label>
          </div>

          <input type="hidden" name={`${method.id}_label`} value={method.label} />
          <input type="hidden" name={`${method.id}_region`} value={method.region} />

          <div className="mt-3 grid-stack gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${method.id}_accountName`}>Account name</label>
              <input id={`${method.id}_accountName`} name={`${method.id}_accountName`} defaultValue={method.accountName} maxLength={120} className="field" placeholder="Full name on the account" />
            </div>
            <div>
              <label className="label" htmlFor={`${method.id}_accountNumber`}>Account number / handle</label>
              <input id={`${method.id}_accountNumber`} name={`${method.id}_accountNumber`} defaultValue={method.accountNumber} maxLength={80} className="field" placeholder={method.id === "wise" ? "@aurorad328" : "09XX XXX XXXX"} />
            </div>
            <div>
              <label className="label" htmlFor={`${method.id}_bankName`}>Bank / provider</label>
              <input id={`${method.id}_bankName`} name={`${method.id}_bankName`} defaultValue={method.bankName} maxLength={80} className="field" />
            </div>
            <div>
              <label className="label" htmlFor={`${method.id}_qrPath`}>QR image path</label>
              <input id={`${method.id}_qrPath`} name={`${method.id}_qrPath`} defaultValue={method.qrPath} maxLength={300} className="field font-mono text-[12px]" placeholder="/payments/wise.png or https://…" />
              <p className="help">Only the uploaded QR files and HTTPS URLs are allowed.</p>
            </div>
            <div>
              <label className="label" htmlFor={`${method.id}_instructionsEn`}>Instructions (English)</label>
              <textarea id={`${method.id}_instructionsEn`} name={`${method.id}_instructionsEn`} defaultValue={method.instructions.en} maxLength={1000} className="field min-h-[80px]!" />
            </div>
            <div>
              <label className="label" htmlFor={`${method.id}_instructionsFil`}>Instructions (Filipino)</label>
              <textarea id={`${method.id}_instructionsFil`} name={`${method.id}_instructionsFil`} defaultValue={method.instructions.fil} maxLength={1000} className="field min-h-[80px]!" />
            </div>
          </div>

          {method.note.en && (
            <p className="mt-2 flex items-start gap-2 rounded-lg border border-[rgba(251,191,36,0.25)] bg-[rgba(245,158,11,0.06)] px-3 py-2 text-[11px] leading-relaxed text-amber-100/80">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {method.note.en}
            </p>
          )}
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save payment settings
        </button>
        <p className="text-[11px] text-faint">
          {configuredSecret ? "Server keys are configured." : "Server keys are not configured."} A method can only be enabled with an account name and an account number or QR.
        </p>
      </div>
    </form>
  );
}
