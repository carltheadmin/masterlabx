import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { AuthShell } from "@/components/site/auth-shell";
import { resendVerificationAction } from "@/lib/actions/auth";
import { ResendVerificationForm } from "@/components/site/auth-forms";

export const metadata: Metadata = { title: "Verify Your Email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const email = (params.email ?? "").slice(0, 254);

  return (
    <AuthShell
      locale={locale}
      title={t(locale, "auth.verifyTitle")}
      subtitle={t(locale, "auth.verifyBody")}
      footer={
        <>
          {locale === "fil" ? "Na-verify na?" : "Already verified?"}{" "}
          <Link href="/login" className="link font-semibold">
            {t(locale, "nav.login")}
          </Link>
        </>
      }
    >
      <ResendVerificationForm action={resendVerificationAction} locale={locale} email={email} />
      <p className="mt-5 text-[11.5px] leading-relaxed text-faint">{t(locale, "auth.verifyHelp")}</p>
    </AuthShell>
  );
}
