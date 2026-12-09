import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const [auth, content] = await Promise.all([getAuthContext(), getSiteContent()]);

  return (
    <div className="flex min-h-screen flex-col bg-ink">
      <SiteHeader
        locale={locale}
        authenticated={Boolean(auth)}
        isAdmin={Boolean(auth?.isAdmin)}
        announcement={content.announcement}
        labels={{
          home: t(locale, "nav.home"),
          store: t(locale, "nav.store"),
          howItWorks: t(locale, "nav.howItWorks"),
          faq: t(locale, "nav.faq"),
          contact: t(locale, "nav.contact"),
          login: t(locale, "nav.login"),
          signup: t(locale, "nav.signup"),
          account: t(locale, "nav.account"),
          admin: t(locale, "nav.admin"),
          openMenu: t(locale, "nav.openMenu"),
          closeMenu: t(locale, "nav.closeMenu"),
        }}
      />
      <div className="border-b border-line/60 bg-[#08070c]">
        <div className="container-x flex items-center justify-between gap-3 py-2.5">
          <p className="truncate pr-3 text-[11.5px] text-muted sm:text-[12px]">{content.announcement[locale]}</p>
          <LanguageSwitcher locale={locale} />
        </div>
      </div>
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
