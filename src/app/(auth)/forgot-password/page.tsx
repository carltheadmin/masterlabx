import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { AuthShell } from "@/components/site/auth-shell";
import { requestPasswordResetAction } from "@/lib/actions/auth";
import { ForgotPasswordForm } from "@/components/site/auth-forms";

export const metadata: Metadata = { title: "Reset Password" };

export default async function ForgotPasswordPage() {
  const locale = await getLocale();

  return (
    <AuthShell
      locale={locale}
      title={t(locale, "auth.resetTitle")}
      subtitle={t(locale, "auth.resetSubtitle")}
      footer={
        <Link href="/login" className="link">
          {locale === "fil" ? "Bumalik sa login" : "Back to log in"}
        </Link>
      }
    >
      <ForgotPasswordForm action={requestPasswordResetAction} locale={locale} />
    </AuthShell>
  );
}
