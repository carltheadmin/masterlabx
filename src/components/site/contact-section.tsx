import Link from "next/link";
import { ArrowRight, BookOpen, CircleHelp, Mail, MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { discordUrl, supportEmail } from "@/lib/env";
import type { SiteContent } from "@/lib/types";

export function ContactSection({ locale, content, showHeading = true }: { locale: Locale; content: SiteContent; showHeading?: boolean }) {
  return (
    <section className="section" id="contact">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-[linear-gradient(180deg,#171717,#111111)] p-7 sm:p-10 lg:p-12">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="grid-bg absolute inset-0 opacity-60" />
            <div
              className="absolute -right-28 -top-28 h-80 w-80 rounded-full opacity-60 blur-[90px]"
              style={{ background: "radial-gradient(circle, rgba(255,121,0,0.32), transparent 70%)" }}
            />
          </div>
          <div className="relative grid-stack gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              {showHeading && <p className="eyebrow mb-3.5">{content.contact.eyebrow[locale]}</p>}
              <h2 className="h2 text-white">{content.contact.title[locale]}</h2>
              <p className="lede mt-4 max-w-lg">{content.contact.description[locale]}</p>
              <p className="mt-4 max-w-lg text-[12.5px] leading-relaxed text-faint">{content.contact.responseNote[locale]}</p>
            </div>
            <div className="grid-stack gap-3.5 sm:grid-cols-2 lg:col-span-6">
              <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
                  <MessageCircle size={16} />
                </span>
                <h3 className="mt-3.5 text-[14px] tracking-[-0.02em] text-white">Discord</h3>
                <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-muted">
                  {locale === "fil" ? "Sumali sa opisyal na KitHaus community." : "Join the official KitHaus community."}
                </p>
                <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm mt-4">
                  {locale === "fil" ? "Sumali sa Discord" : "Join Our Discord"} <ArrowRight size={12} />
                </a>
              </div>
              <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-orange-light">
                  <Mail size={16} />
                </span>
                <h3 className="mt-3.5 text-[14px] tracking-[-0.02em] text-white">Email</h3>
                <p className="mt-1.5 flex-1 break-all text-[12px] leading-relaxed text-muted">{supportEmail}</p>
                <a href={`mailto:${supportEmail}`} className="btn btn-secondary btn-sm mt-4">
                  {locale === "fil" ? "Mag-email sa Support" : "Send an Email"} <ArrowRight size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SupportLinks({ locale }: { locale: Locale }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
        <MessageCircle size={14} /> Discord
      </a>
      <a href={`mailto:${supportEmail}`} className="btn btn-secondary btn-sm">
        <Mail size={14} /> {supportEmail}
      </a>
      <Link href="/faq" className="btn btn-ghost btn-sm">
        <CircleHelp size={14} /> {t(locale, "nav.faq")}
      </Link>
      <Link href="/how-it-works" className="btn btn-ghost btn-sm">
        <BookOpen size={14} /> {t(locale, "nav.howItWorks")}
      </Link>
    </div>
  );
}
