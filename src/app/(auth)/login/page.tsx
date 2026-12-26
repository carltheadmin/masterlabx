import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { getAuthContext } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { AuthShell } from "@/components/site/auth-shell";
import { signInAction } from "@/lib/actions/auth";
import { LoginForm } from "@/components/site/auth-forms";
import { safeNextPath } from "@/lib/redirects";
import { googleEnabled } from "@/lib/oauth";

export const metadata: Metadata = { title: "Log In" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const auth = await getAuthContext();
  const requestedNext = safeNextPath(params.next, "/");
  const next = requestedNext === "/admin" ? "/admin" : "/";
  if (auth) redirect(next);

  return (
    <AuthShell
      locale={locale}
      title={t(locale, "auth.loginTitle")}
      subtitle={t(locale, "auth.loginSubtitle")}
      footer={
        <>
          {t(locale, "auth.noAccount")}{" "}
          <Link href={`/register?next=${encodeURIComponent(next)}`} className="link font-semibold">
            {t(locale, "nav.signup")}
          </Link>
        </>
      }
    >
      {params.error === "link_expired" && (
        <div className="mb-4 rounded-xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.08)] px-3.5 py-3 text-[12.5px] text-red-300">
          {locale === "fil"
            ? "Nag-expire na o nagamit na ang link. Mag-request ng bago."
            : "That link expired or was already used. Request a new one."}
        </div>
      )}
      <LoginForm action={signInAction} next={next} locale={locale} googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
