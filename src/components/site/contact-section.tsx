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
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-60 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(112,40,232,0.28), transparent 70%)" }}
          />
          <div className="relative grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              {showHeading && <p className="eyebrow mb-3">{content.contact.eyebrow[locale]}</p>}
              <h2 className="h2 text-white">{content.contact.title[locale]}</h2>
              <p className="lede mt-4 max-w-lg">{content.contact.description[locale]}</p>
              <p className="mt-4 max-w-lg text-[12.5px] leading-relaxed text-faint">{content.contact.responseNote[locale]}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="surface flex flex-col p-5">
                <MessageCircle size={20} className="text-purple-bright" />
                <h3 className="mt-3 text-[15px] text-white">Discord</h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-muted">
                  {locale === "fil" ? "Sumali sa opisyal na MasterLabX community." : "Join the official MasterLabX community."}
                </p>
                <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm mt-4">
                  {locale === "fil" ? "Sumali sa Discord" : "Join Our Discord"} <ArrowRight size={13} />
                </a>
              </div>
              <div className="surface flex flex-col p-5">
                <Mail size={20} className="text-purple-bright" />
                <h3 className="mt-3 text-[15px] text-white">Email</h3>
                <p className="mt-1.5 flex-1 break-all text-[12.5px] leading-relaxed text-muted">{supportEmail}</p>
                <a href={`mailto:${supportEmail}`} className="btn btn-secondary btn-sm mt-4">
                  {locale === "fil" ? "Mag-email sa Support" : "Send an Email"} <ArrowRight size={13} />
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
