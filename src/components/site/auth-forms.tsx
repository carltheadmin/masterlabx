"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { ActionForm, FieldError, PasswordField } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Action = (state: FormState | undefined, formData: FormData) => Promise<FormState>;

function GoogleButton({ locale, next }: { locale: Locale; next: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signInWithGoogle() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError(t(locale, "auth.googleUnavailable"));
      return;
    }
    setBusy(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (oauthError) {
      setError(t(locale, "auth.googleUnavailable"));
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={signInWithGoogle} disabled={busy} className="btn btn-secondary w-full">
        <GoogleMark /> {t(locale, "auth.google")}
      </button>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div className="my-5 flex items-center gap-3">
      <span className="h-px flex-1 bg-line" />
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">{label}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function LoginForm({ action, next, locale, googleEnabled }: { action: Action; next: string; locale: Locale; googleEnabled: boolean }) {
  return (
    <>
      {googleEnabled && (
        <>
          <GoogleButton locale={locale} next={next} />
          <Divider label={locale === "fil" ? "o mag-email" : "or use email"} />
        </>
      )}
      <ActionForm action={action} submitLabel={t(locale, "nav.login")} pendingLabel={t(locale, "common.loading")}>
        <input type="hidden" name="next" value={next} />
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="email">
              {t(locale, "common.email")}
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="field" placeholder="you@gmail.com" />
          </div>
          <PasswordField name="password" label={t(locale, "common.password")} autoComplete="current-password" />
        </div>
        <div className="mt-2 text-right">
          <Link href="/forgot-password" className="text-[12px] text-orange-light hover:text-paper">
            {t(locale, "auth.forgot")}
          </Link>
        </div>
      </ActionForm>
    </>
  );
}

export function RegisterForm({ action, next, locale, googleEnabled }: { action: Action; next: string; locale: Locale; googleEnabled: boolean }) {
  return (
    <>
      {googleEnabled && (
        <>
          <GoogleButton locale={locale} next={next} />
          <Divider label={locale === "fil" ? "o mag-email" : "or use email"} />
        </>
      )}
      <ActionForm action={action} submitLabel={t(locale, "nav.signup")} pendingLabel={locale === "fil" ? "Ginagawa ang account…" : "Creating account…"}>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="locale" value={locale} />
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="fullName">
              {t(locale, "common.fullName")}
            </label>
            <input id="fullName" name="fullName" type="text" autoComplete="name" required minLength={2} maxLength={120} className="field" placeholder={locale === "fil" ? "Juan Dela Cruz" : "Juan Dela Cruz"} />
          </div>
          <div>
            <label className="label" htmlFor="email">
              {t(locale, "common.email")}
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="field" placeholder="you@gmail.com" />
            <p className="help">
              {locale === "fil"
                ? "Dito ipapadala ang delivery details ng Claude Skill mo. Gumamit ng aktibong email address."
                : "Your Claude Skill delivery details are sent here. Use an active email address."}
            </p>
          </div>
          <div>
            <label className="label" htmlFor="country">
              {t(locale, "common.country")}
            </label>
            <select id="country" name="country" required className="field" defaultValue={locale === "fil" ? "Philippines" : ""}>
              <option value="" disabled>
                {locale === "fil" ? "Pumili ng bansa" : "Select your country"}
              </option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
          <PasswordField name="password" label={t(locale, "common.password")} help={t(locale, "auth.passwordHint")} />
          <PasswordField name="confirmPassword" label={t(locale, "auth.confirmPassword")} />
          <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted">
            <input type="checkbox" name="agree" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#B8943E]" />
            <span>
              {locale === "fil" ? "Sang-ayon ako sa " : "I agree to the "}
              <Link href="/legal/terms" className="link">
                {locale === "fil" ? "Mga Tuntunin" : "Terms"}
              </Link>{" "}
              {locale === "fil" ? "at " : "and "}
              <Link href="/legal/privacy" className="link">
                {locale === "fil" ? "Patakaran sa Privacy" : "Privacy Policy"}
              </Link>
              .
            </span>
          </label>
        </div>
      </ActionForm>
      <p className="mt-5 text-center text-[12px] text-muted">
        {locale === "fil" ? "May account ka na pero hindi na-verify ang email? " : "Already signed up but didn’t get the email? "}
        <Link href="/verify-email" className="link font-semibold">
          {locale === "fil" ? "Ipadala muli ang verification" : "Resend verification"}
        </Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm({ action, locale }: { action: Action; locale: Locale }) {
  return (
    <ActionForm action={action} submitLabel={t(locale, "auth.sendReset")} pendingLabel={t(locale, "common.loading")}>
      <div>
        <label className="label" htmlFor="email">
          {t(locale, "common.email")}
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" placeholder="you@gmail.com" />
      </div>
    </ActionForm>
  );
}

export function ResetPasswordForm({ action, locale }: { action: Action; locale: Locale }) {
  return (
    <ActionForm action={action} submitLabel={t(locale, "auth.updatePassword")} pendingLabel={t(locale, "common.loading")}>
      <div className="space-y-4">
        <PasswordField name="password" label={t(locale, "auth.newPassword")} help={t(locale, "auth.passwordHint")} />
        <PasswordField name="confirmPassword" label={t(locale, "auth.confirmPassword")} />
      </div>
    </ActionForm>
  );
}

export function ResendVerificationForm({ action, locale, email }: { action: Action; locale: Locale; email: string }) {
  return (
    <ActionForm
      action={action}
      submitLabel={locale === "fil" ? "Ipadala muli ang verification" : "Resend verification email"}
      pendingLabel={t(locale, "common.loading")}
    >
      {email ? (
        <>
          <input type="hidden" name="email" value={email} />
          <div className="flex items-start gap-2.5 rounded-xl border border-line bg-card px-3.5 py-3">
            <Mail size={15} className="mt-0.5 shrink-0 text-orange-bright" />
            <p className="text-[12px] leading-relaxed text-muted">
              {locale === "fil" ? "Ipinadala sa " : "Sent to "}
              <strong className="text-paper">{email}</strong>. {t(locale, "auth.verifyHelp")}
            </p>
          </div>
        </>
      ) : (
        <div>
          <label className="label" htmlFor="resend-email">{t(locale, "common.email")}</label>
          <input id="resend-email" name="email" type="email" autoComplete="email" required maxLength={254} className="field" placeholder="you@gmail.com" />
          <p className="help">{t(locale, "auth.verifyHelp")}</p>
        </div>
      )}
    </ActionForm>
  );
}

export function GoogleMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.2s2.7-6.2 6-6.2c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.1 14.7 2 12 2 6.9 2 2.8 6.1 2.8 12S6.9 22 12 22c5.3 0 8.8-3.7 8.8-9 0-.6-.1-1-.2-1.5H12z" />
    </svg>
  );
}

const COUNTRIES = [
  "Philippines",
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "New Zealand",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Thailand",
  "Vietnam",
  "Japan",
  "South Korea",
  "India",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Kuwait",
  "Hong Kong",
  "Taiwan",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Netherlands",
  "Ireland",
  "Sweden",
  "Norway",
  "Denmark",
  "Switzerland",
  "Brazil",
  "Mexico",
  "South Africa",
  "Nigeria",
  "Other",
];
