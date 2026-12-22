"use client";

import { useActionState, useState } from "react";
import { Loader2, Mail, KeyRound } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { updateProfileAction } from "@/lib/actions/account";
import { requestPasswordResetAction, resendVerificationAction } from "@/lib/actions/auth";
import { initialState } from "@/components/ui/form";

export function ProfileSettingsForm({
  locale,
  profile,
  email,
  verified,
}: {
  locale: Locale;
  profile: { fullName: string; country: string; locale: "en" | "fil" };
  email: string;
  verified: boolean;
}) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <p
          className={`rounded-lg border px-3 py-2 text-[12px] ${
            state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-300" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-300"
          }`}
          role="status"
        >
          {state.message}
        </p>
      )}
      <div className="grid-stack gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="fullName">
            {t(locale, "common.fullName")}
          </label>
          <input id="fullName" name="fullName" defaultValue={profile.fullName} required minLength={2} maxLength={120} className="field" />
          {state.errors?.fullName && <p className="error-text">{state.errors.fullName}</p>}
        </div>
        <div>
          <label className="label" htmlFor="country">
            {t(locale, "common.country")}
          </label>
          <input id="country" name="country" defaultValue={profile.country} required maxLength={80} className="field" />
          {state.errors?.country && <p className="error-text">{state.errors.country}</p>}
        </div>
        <div>
          <label className="label" htmlFor="locale">
            {locale === "fil" ? "Wika ng account" : "Account language"}
          </label>
          <select id="locale" name="locale" defaultValue={profile.locale} className="field">
            <option value="en">English</option>
            <option value="fil">Filipino</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="email-readonly">
            {t(locale, "common.email")}
          </label>
          <input id="email-readonly" value={email} readOnly disabled className="field" />
          <p className="help">
            {verified ? (locale === "fil" ? "Na-verify" : "Verified") : locale === "fil" ? "Hindi pa na-verify" : "Not verified"}
          </p>
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
        {pending && <Loader2 size={13} className="animate-spin" />} {t(locale, "common.save")}
      </button>
    </form>
  );
}

export function SecuritySettings({ locale, email }: { locale: Locale; email: string }) {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="email" value={email} />
      {state.message && (
        <p className="mb-3 rounded-lg border border-line bg-ink-2 px-3 py-2 text-[11.5px] leading-relaxed text-orange-light" role="status">
          {state.message}
        </p>
      )}
      <button type="submit" className="btn btn-secondary btn-sm" disabled={pending}>
        {pending ? <Loader2 size={13} className="animate-spin" /> : <KeyRound size={13} />}{" "}
        {locale === "fil" ? "Magpadala ng password reset link" : "Send password reset link"}
      </button>
    </form>
  );
}

export function ResendVerification({ locale, email }: { locale: Locale; email: string }) {
  const [state, formAction, pending] = useActionState(resendVerificationAction, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="email" value={email} />
      {state.message && <p className="mb-2 text-[11.5px] text-orange-light">{state.message}</p>}
      <button type="submit" className="btn btn-secondary btn-sm" disabled={pending}>
        {pending ? <Loader2 size={13} className="animate-spin" /> : <Mail size={13} />}{" "}
        {locale === "fil" ? "Ipadala muli ang verification" : "Resend verification email"}
      </button>
    </form>
  );
}
