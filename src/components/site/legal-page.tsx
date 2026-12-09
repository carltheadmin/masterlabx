import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { SiteContent } from "@/lib/types";
import { supportEmail } from "@/lib/env";
import { LegalNav } from "@/components/site/legal-nav";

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
    <>
      <div className="relative border-b border-white/[0.06]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="grid-bg absolute inset-0 opacity-70" />
          <div
            className="absolute -top-40 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
            style={{
              background:
                "radial-gradient(ellipse, rgba(122,43,240,0.3), transparent 70%)",
            }}
          />
        </div>
        <div className="container-x relative pb-10 pt-7 md:pb-14 md:pt-9">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11.5px] text-faint transition-colors hover:text-white"
          >
            <ArrowLeft size={13} /> {t(locale, "nav.home")}
          </Link>
          <div className="mt-4 max-w-3xl">
            <p className="eyebrow mb-3.5">MasterLabX</p>
            <h1 className="h1 text-white">{title}</h1>
            <p className="mt-4 text-[12px] text-faint">
              {locale === "fil" ? "Huling na-update" : "Last updated"}:{" "}
              {updated} · {locale === "fil" ? "Bersyon" : "Version"} 1.0
            </p>
          </div>
        </div>
      </div>

      <div className="container-x pb-16 pt-8 md:pb-24 md:pt-10">
        <div className="grid-stack gap-10 lg:grid-cols-12 lg:gap-12">
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="surface sticky top-[calc(var(--sticky-offset)+8px)] p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">
                {locale === "fil" ? "Mga Legal na Pahina" : "Legal pages"}
              </p>
              <LegalNav locale={locale} />
              <div className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-[11px] leading-relaxed text-faint">
                <Info
                  size={13}
                  className="mt-0.5 shrink-0 text-purple-bright"
                />
                <span>{t(locale, "legal.placeholderNote")}</span>
              </div>
            </div>
          </aside>
          <article className="order-1 lg:order-2 lg:col-span-9">
            <div className="prose-mlx">{children}</div>
            <div className="mt-10 rounded-2xl border border-line bg-card px-5 py-4">
              <p className="text-[12.5px] leading-relaxed text-muted">
                {locale === "fil"
                  ? "Mga tanong tungkol sa dokumentong ito?"
                  : "Questions about this document?"}{" "}
                <a href={`mailto:${supportEmail}`} className="link">
                  {supportEmail}
                </a>
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-faint">
                {locale === "fil" ? "Negosyo" : "Business"}:{" "}
                {content.legal.businessName} ·{" "}
                {locale === "fil" ? "Address" : "Address"}:{" "}
                {content.legal.registeredAddress}
              </p>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
