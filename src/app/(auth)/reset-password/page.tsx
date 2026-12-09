import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { AuthShell } from "@/components/site/auth-shell";
import { updatePasswordAction } from "@/lib/actions/auth";
import { ResetPasswordForm } from "@/components/site/auth-forms";
import { getAuthContext } from "@/lib/auth";

export const metadata: Metadata = { title: "Set a New Password" };

export default async function ResetPasswordPage() {
  const locale = await getLocale();
  const auth = await getAuthContext();

  return (
    <AuthShell
      locale={locale}
      title={t(locale, "auth.resetTitle")}
      subtitle={
        auth
          ? locale === "fil"
            ? "Pumili ng malakas na bagong password para sa iyong account."
            : "Choose a strong new password for your account."
          : locale === "fil"
            ? "Buksan muna ang reset link mula sa iyong email, pagkatapos ay bumalik sa page na ito."
            : "Open the reset link from your email first, then return to this page."
      }
    >
      <ResetPasswordForm action={updatePasswordAction} locale={locale} />
    </AuthShell>
  );
}
