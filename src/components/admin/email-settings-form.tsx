"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { saveEmailSettingsAction } from "@/lib/actions/admin-settings";
import type { EmailSettings } from "@/lib/types";
import { BilingualField } from "@/components/admin/content-forms";

export function EmailSettingsForm({ settings }: { settings: EmailSettings }) {
  const [state, formAction, pending] = useActionState(saveEmailSettingsAction as (s: FormState | undefined, f: FormData) => Promise<FormState>, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <p role="status" className={`rounded-lg border px-3 py-2 text-[12px] ${state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-200" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-200"}`}>
          {state.message}
        </p>
      )}
      <div className="grid-stack gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="senderName">Sender name</label>
          <input id="senderName" name="senderName" defaultValue={settings.senderName} maxLength={120} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="supportEmail">Support / sender email</label>
          <input id="supportEmail" name="supportEmail" type="email" defaultValue={settings.supportEmail} maxLength={160} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="adminNotificationEmail">Admin notification email</label>
          <input id="adminNotificationEmail" name="adminNotificationEmail" type="email" defaultValue={settings.adminNotificationEmail} maxLength={160} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="signature">Signature</label>
          <input id="signature" name="signature" defaultValue={settings.signature} maxLength={200} className="field" />
        </div>
      </div>

      <div className="grid-stack gap-2 sm:grid-cols-3">
        {[
          { name: "verificationEnabled", label: "Account verification", value: settings.verificationEnabled },
          { name: "resetEnabled", label: "Password reset", value: settings.resetEnabled },
          { name: "securityNoticesEnabled", label: "Security notices", value: settings.securityNoticesEnabled },
        ].map((toggle) => (
          <label key={toggle.name} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-[12px] text-muted">
            <input type="checkbox" name={toggle.name} defaultChecked={toggle.value} className="h-4 w-4 accent-[#7028E8]" /> {toggle.label}
          </label>
        ))}
      </div>

      <BilingualField
        label="Manual delivery email template (copy into Gmail)"
        base="deliveryTemplate"
        en={settings.deliveryTemplate.en}
        fil={settings.deliveryTemplate.fil}
        textarea
        maxLength={2000}
        help="Placeholders: {{customer_name}}, {{order_id}}, {{product_name}}, {{signature}}. This template is for you to copy; the site does not send product links itself."
      />

      <div className="border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save email settings
        </button>
      </div>
    </form>
  );
}
