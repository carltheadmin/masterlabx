"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { saveGeneralSettingsAction } from "@/lib/actions/admin-settings";
import type { GeneralSettings } from "@/lib/types";
import { BilingualField } from "@/components/admin/content-forms";

export function GeneralSettingsForm({ settings }: { settings: GeneralSettings }) {
  const [state, formAction, pending] = useActionState(saveGeneralSettingsAction as (s: FormState | undefined, f: FormData) => Promise<FormState>, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <p role="status" className={`rounded-lg border px-3 py-2 text-[12px] ${state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-200" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-200"}`}>
          {state.message}
        </p>
      )}
      <div className="grid-stack gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="storeName">Store name</label>
          <input id="storeName" name="storeName" defaultValue={settings.storeName} maxLength={80} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="supportEmail">Support email</label>
          <input id="supportEmail" name="supportEmail" type="email" defaultValue={settings.supportEmail} maxLength={160} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="discordUrl">Official Discord invite</label>
          <input id="discordUrl" name="discordUrl" type="url" defaultValue={settings.discordUrl} maxLength={200} className="field" />
        </div>
      </div>
      <BilingualField
        label="Operational note (shown to customers only if you enable maintenance messaging)"
        base="maintenanceNote"
        en={settings.maintenanceNote.en}
        fil={settings.maintenanceNote.fil}
        textarea
        maxLength={400}
      />
      <div className="border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save general settings
        </button>
      </div>
    </form>
  );
}
