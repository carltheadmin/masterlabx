import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getUnreadCount } from "@/lib/data";
import { t } from "@/lib/i18n";
import { AccountNav } from "@/components/account/account-nav";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { signOutAction } from "@/lib/actions/auth";
import { Logo } from "@/components/site/logo";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthContext();
  if (!auth) redirect("/login?next=/account");
  const locale = await getLocale();
  const unread = await getUnreadCount(auth.user.id);
  const name = auth.profile?.full_name?.trim() || auth.user.email.split("@")[0];

  return (
    <div className="min-h-screen bg-ink">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-shell/90 backdrop-blur-xl">
        <div className="container-x flex h-[64px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="MasterLabX home">
              <Logo height={18} />
            </Link>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <span className="hidden text-[12px] font-medium text-muted sm:block">{t(locale, "account.title")}</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher locale={locale} />
            {auth.isAdmin && (
              <Link href="/admin" className="btn btn-ghost btn-sm">
                <ShieldCheck size={14} /> <span className="hidden sm:inline">{t(locale, "nav.admin")}</span>
              </Link>
            )}
            <Link href="/store" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              <ArrowLeft size={14} /> {t(locale, "nav.store")}
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="btn btn-secondary btn-sm">
                <LogOut size={14} /> <span className="hidden sm:inline">{t(locale, "nav.logout")}</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container-x py-7 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-faint">{t(locale, "account.title")}</p>
            <h1 className="mt-1 text-[clamp(1.5rem,2.6vw,2rem)] text-white">
              {locale === "fil" ? "Kumusta" : "Welcome back"}, {name}
            </h1>
          </div>
          <p className="text-[11.5px] text-faint">{auth.user.email}</p>
        </div>

        <div className="grid-stack gap-7 md:grid-cols-[220px_1fr]">
          <aside>
            <AccountNav locale={locale} unread={unread} />
            <div className="mt-5 hidden rounded-xl border border-line bg-card p-4 md:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{locale === "fil" ? "Suporta" : "Support"}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {locale === "fil" ? "Isama ang Order ID sa mensahe." : "Include your Order ID in messages."}
              </p>
              <Link href="/contact" className="btn btn-secondary btn-sm mt-3 w-full">
                {t(locale, "nav.contact")}
              </Link>
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
