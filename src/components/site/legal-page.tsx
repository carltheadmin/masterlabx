import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { SiteContent } from "@/lib/types";
import { supportEmail } from "@/lib/env";

export function LegalShell({
  locale,
  content,
  title,
  updated,
  children,
}: {
  locale: Locale;
  content: SiteContent;
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="container-x py-10 md:py-14">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[12.5px] text-faint transition-colors hover:text-white">
        <ArrowLeft size={14} /> {t(locale, "nav.home")}
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="surface sticky top-[132px] p-5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">
              {locale === "fil" ? "Mga Legal na Pahina" : "Legal pages"}
            </p>
            <nav className="mt-3 flex flex-col gap-1.5 text-[13px]">
              {[
                { href: "/legal/terms", en: "Terms of Service", fil: "Mga Tuntunin ng Serbisyo" },
                { href: "/legal/privacy", en: "Privacy Policy", fil: "Patakaran sa Privacy" },
                { href: "/legal/refund", en: "Refund Policy", fil: "Patakaran sa Refund" },
                { href: "/legal/license", en: "Digital Product License", fil: "Lisensya ng Digital Product" },
              ].map((item) => (
                <Link key={item.href} href={item.href} className="rounded-lg px-2.5 py-1.5 text-muted transition-colors hover:bg-[#17131f] hover:text-white">
                  {locale === "fil" ? item.fil : item.en}
                </Link>
              ))}
            </nav>
            <div className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-[11px] leading-relaxed text-faint">
              <Info size={13} className="mt-0.5 shrink-0 text-purple-bright" />
              <span>{t(locale, "legal.placeholderNote")}</span>
            </div>
          </div>
        </aside>
        <article className="lg:col-span-9">
          <p className="eyebrow mb-3">MasterLabX</p>
          <h1 className="h1 text-[clamp(2rem,4vw,3rem)]! text-white">{title}</h1>
          <p className="mt-3 text-[12.5px] text-faint">
            {locale === "fil" ? "Huling na-update" : "Last updated"}: {updated} · {locale === "fil" ? "Bersyon" : "Version"} 1.0
          </p>
          <div className="prose-mlx mt-8">{children}</div>
          <div className="mt-10 rounded-2xl border border-line bg-card px-5 py-4">
            <p className="text-[12.5px] leading-relaxed text-muted">
              {locale === "fil" ? "Mga tanong tungkol sa dokumentong ito?" : "Questions about this document?"}{" "}
              <a href={`mailto:${supportEmail}`} className="link">
                {supportEmail}
              </a>
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-faint">
              {locale === "fil" ? "Negosyo" : "Business"}: {content.legal.businessName} ·{" "}
              {locale === "fil" ? "Address" : "Address"}: {content.legal.registeredAddress}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
