import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { getAuthContext } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { AuthShell } from "@/components/site/auth-shell";
import { registerAction } from "@/lib/actions/auth";
import { RegisterForm } from "@/components/site/auth-forms";
import { safeNextPath } from "@/lib/redirects";
import { googleEnabled } from "@/lib/oauth";

export const metadata: Metadata = { title: "Sign Up" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const auth = await getAuthContext();
  const next = safeNextPath(params.next, "/account");
  if (auth) redirect(next);

  return (
    <AuthShell
      locale={locale}
      title={t(locale, "auth.registerTitle")}
      subtitle={t(locale, "auth.registerSubtitle")}
      footer={
        <>
          {t(locale, "auth.haveAccount")}{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="link font-semibold">
            {t(locale, "nav.login")}
          </Link>
        </>
      }
    >
      <RegisterForm action={registerAction} next={next} locale={locale} googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
