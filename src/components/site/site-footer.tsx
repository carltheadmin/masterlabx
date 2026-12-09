import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { SiteContent } from "@/lib/types";
import { discordUrl, supportEmail } from "@/lib/env";
import { Logo } from "@/components/site/logo";

export function SiteFooter({ locale, content }: { locale: Locale; content: SiteContent }) {
  const year = new Date().getFullYear();
  const explore = [
    { href: "/", label: t(locale, "nav.home") },
    { href: "/store", label: t(locale, "nav.store") },
    { href: "/how-it-works", label: t(locale, "nav.howItWorks") },
    { href: "/faq", label: t(locale, "nav.faq") },
    { href: "/contact", label: t(locale, "nav.contact") },
  ];
  const legal = [
    { href: "/legal/terms", label: locale === "fil" ? "Mga Tuntunin ng Serbisyo" : "Terms of Service" },
    { href: "/legal/privacy", label: locale === "fil" ? "Patakaran sa Privacy" : "Privacy Policy" },
    { href: "/legal/refund", label: locale === "fil" ? "Patakaran sa Refund" : "Refund Policy" },
    { href: "/legal/license", label: locale === "fil" ? "Lisensya ng Digital Product" : "Digital Product License" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#07060b]">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-56 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full opacity-50 blur-[110px]"
        style={{ background: "radial-gradient(ellipse at center, rgba(122,43,240,0.28), transparent 70%)" }}
      />
      <div className="container-x relative">
        <div className="grid-stack gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-16">
          <div className="md:col-span-5 lg:col-span-4">
            <Link href="/" aria-label="MasterLabX home" className="inline-flex">
              <Logo height={25} />
            </Link>
            <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-muted">
              {content.footer.description[locale] || content.footer.description.en}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 text-[13px]">
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-2.5 text-muted transition-colors hover:text-white"
              >
                <Mail size={14} className="text-purple-bright" /> {supportEmail}
              </a>
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-muted transition-colors hover:text-white"
              >
                <MessageCircle size={14} className="text-purple-bright" /> discord.gg/JDd8y8dxzn
              </a>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-2 lg:col-start-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
              {t(locale, "footer.explore")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[12.5px] text-muted transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 lg:col-span-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
              {t(locale, "footer.legal")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {legal.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[12.5px] text-muted transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 lg:col-span-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
              {t(locale, "footer.support")}
            </h3>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              {locale === "fil"
                ? "Kailangan ng tulong sa order o produkto? Sumulat sa support o sumali sa Discord."
                : "Need help with an order or a product? Email support or join the community."}
            </p>
            <Link href="/contact" className="btn btn-secondary btn-sm mt-4">
              {t(locale, "nav.contact")}
            </Link>
          </div>
        </div>

        <div className="glow-line" />
        <div className="flex flex-col items-start justify-between gap-3 py-6 text-[11.5px] text-faint sm:flex-row sm:items-center">
          <p className="flex items-center gap-2">
            <span>
              © {year} MasterLabX. {t(locale, "footer.rights")}
            </span>
          </p>
          <p>{t(locale, "footer.madeFor")}</p>
        </div>
      </div>
    </footer>
  );
}
