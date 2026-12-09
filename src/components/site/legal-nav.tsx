"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const pages = [
  { href: "/legal/terms", en: "Terms of Service", fil: "Mga Tuntunin ng Serbisyo" },
  { href: "/legal/privacy", en: "Privacy Policy", fil: "Patakaran sa Privacy" },
  { href: "/legal/refund", en: "Refund Policy", fil: "Patakaran sa Refund" },
  { href: "/legal/license", en: "Digital Product License", fil: "Lisensya ng Digital Product" },
];

export function LegalNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Legal" className="mt-3 flex flex-col gap-0.5">
      {pages.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-lg px-3 py-2 text-[12.5px] transition-colors ${
              active
                ? "bg-white/[0.05] font-semibold text-white"
                : "text-muted hover:bg-white/[0.03] hover:text-white"
            }`}
          >
            {active && (
              <span
                aria-hidden
                className="absolute left-0 top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-purple-bright"
              />
            )}
            {locale === "fil" ? item.fil : item.en}
          </Link>
        );
      })}
    </nav>
  );
}
