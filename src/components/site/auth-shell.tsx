import Link from "next/link";
import { ArrowLeft, Gift, PlayCircle, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Logo } from "@/components/site/logo";

export function AuthShell({
  locale,
  title,
  subtitle,
  children,
  footer,
}: {
  locale: Locale;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid-stack min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-white/[0.06] bg-shell lg:block">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, rgba(255,121,0,0.22), transparent 55%), radial-gradient(circle at 70% 80%, rgba(255,121,0,0.12), transparent 55%)",
          }}
        />
        <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 800 900" fill="none" preserveAspectRatio="none">
          <path d="M-50 700C150 620 330 540 520 580C680 614 760 700 860 650" stroke="url(#auth-line)" strokeWidth="1" />
          <path d="M-50 760C200 660 380 600 580 640C720 668 780 740 860 710" stroke="url(#auth-line)" strokeWidth="1" />
          <defs>
            <linearGradient id="auth-line" x1="0" y1="0" x2="800" y2="0">
              <stop stopColor="#FF7900" stopOpacity="0" />
              <stop offset="0.5" stopColor="#FF9A00" stopOpacity="0.6" />
              <stop offset="1" stopColor="#FF7900" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" aria-label="KitHaus home">
            <Logo height={26} />
          </Link>
          <div className="max-w-md">
            <p className="eyebrow mb-4">{locale === "fil" ? "Ang Iyong AI Mastery Hub" : "Your Hub for AI Mastery"}</p>
            <h2 className="text-[clamp(2rem,3.2vw,2.7rem)] font-bold text-white">
              {locale === "fil" ? (
                <>
                  Isang account para sa <span className="text-orange-light">lahat ng order</span>.
                </>
              ) : (
                <>
                  One account for every <span className="text-orange-light">Claude Skill</span> you order.
                </>
              )}
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">
              {locale === "fil"
                ? "Subaybayan ang status ng bayad, kasaysayan ng resibo, at delivery sa iyong rehistradong Gmail — lahat sa isang lugar."
                : "Track payment status, receipt history, and Gmail delivery in one place."}
            </p>
            <ul className="mt-7 space-y-3">
              {[
                { icon: ShieldCheck, text: locale === "fil" ? "Manu-manong pag-verify ng bayad" : "Manual payment verification" },
                { icon: Gift, text: locale === "fil" ? "Bonus Masterprompt sa bawat bayad na order" : "Bonus Masterprompt in every paid order" },
                { icon: PlayCircle, text: locale === "fil" ? "Kumpletong video guide pagkatapos ng delivery" : "Full video guide after delivery" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3 text-[13px] text-muted">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(255,121,0,0.3)] bg-[rgba(255,121,0,0.1)] text-orange-light">
                    <item.icon size={15} />
                  </span>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[11.5px] text-faint">
            {locale === "fil"
              ? "Hindi kami kailanman hihingi ng password o one-time code."
              : "We never ask for your password or a one-time code."}
          </p>
        </div>
      </div>

      <div className="relative flex flex-col bg-ink">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 lg:justify-end lg:px-8">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <Logo height={19} />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher locale={locale} />
            <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] text-faint hover:text-white">
              <ArrowLeft size={13} /> {t(locale, "nav.home")}
            </Link>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:py-12">
          <div className="w-full max-w-[410px]">
            <h1 className="text-[clamp(1.7rem,3vw,2.15rem)] font-bold text-white">{title}</h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{subtitle}</p>
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-6 text-center text-[13px] text-muted">{footer}</div>}
          </div>
        </div>
        <div className="border-t border-white/[0.06] px-5 py-4 text-center text-[11px] text-faint lg:px-8">
          © {new Date().getFullYear()} KitHaus · {t(locale, "footer.madeFor")}
        </div>
      </div>
    </div>
  );
}
