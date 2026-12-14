import type { ReactNode } from "react";
import { Gift, ShieldCheck, Video } from "lucide-react";
import type { Locale } from "@/lib/i18n";

/**
 * Shared page masthead for interior pages (store, FAQ, how it works, contact…).
 * Keeps the eyebrow → headline → lede rhythm identical everywhere and provides
 * the same warm orange glow + hairline grid the homepage hero uses.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  aside,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  /** Optional right-hand column, shown from 1024px up (facts, quick links…). */
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0" />
        <div
          className="absolute -top-48 left-1/2 h-[440px] w-[880px] -translate-x-1/2 rounded-full opacity-50 blur-[130px]"
          style={{ background: "radial-gradient(ellipse, rgba(255,121,0,0.32), transparent 70%)" }}
        />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      </div>
      <div className="container-x relative py-12 sm:py-16 md:py-20">
        <div
          className={
            aside
              ? "grid-stack items-end gap-10 lg:grid-cols-12 lg:gap-14"
              : "max-w-3xl"
          }
        >
          <div className={aside ? "lg:col-span-7" : undefined}>
            {eyebrow && <p className="eyebrow animate-rise mb-4">{eyebrow}</p>}
            <h1 className="h1 animate-rise text-white" style={{ animationDelay: "60ms" }}>
              {title}
            </h1>
            {description && (
              <p className="lede animate-rise mt-5 max-w-2xl" style={{ animationDelay: "110ms" }}>
                {description}
              </p>
            )}
            {actions && (
              <div className="animate-rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "160ms" }}>
                {actions}
              </div>
            )}
          </div>
          {aside && (
            <div className="animate-rise hidden lg:col-span-5 lg:block" style={{ animationDelay: "180ms" }}>
              {aside}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

/**
 * Three quiet facts that are true for every paid order. Used in interior page
 * heroes so the right column carries information instead of empty space.
 */
export function HeroFacts({ locale }: { locale: Locale }) {
  const facts = [
    {
      icon: Gift,
      title: locale === "fil" ? "Bonus Masterprompt" : "Bonus Masterprompt",
      body: locale === "fil" ? "Kasama sa bawat bayad na order." : "Included in every paid order.",
    },
    {
      icon: Video,
      title: locale === "fil" ? "Kumpletong video guide" : "Full video guide",
      body: locale === "fil" ? "Hakbang-hakbang na walkthrough." : "A step-by-step walkthrough.",
    },
    {
      icon: ShieldCheck,
      title: locale === "fil" ? "Manu-manong pagsusuri" : "Manual review",
      body: locale === "fil" ? "Sinusuri ng tao ang bawat resibo." : "A person checks every receipt.",
    },
  ];

  return (
    <ul className="grid-stack gap-2.5">
      {facts.map((fact) => (
        <li
          key={fact.title}
          className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 backdrop-blur-sm"
        >
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-bright/25 bg-orange/12 text-orange-light">
            <fact.icon size={13} />
          </span>
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold tracking-[-0.015em] text-white">{fact.title}</span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-faint">{fact.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
