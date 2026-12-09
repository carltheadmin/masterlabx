"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n";

export function LanguageSwitcher({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-[#0e0c14] p-0.5" role="group" aria-label="Language">
      <Languages size={13} className="ml-2 text-faint" aria-hidden />
      {locales.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => choose(item)}
          disabled={pending}
          aria-pressed={locale === item}
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            locale === item ? "bg-purple text-white" : "text-muted hover:text-white"
          }`}
        >
          {item === "en" ? "EN" : "FIL"}
          {compact ? "" : ""}
        </button>
      ))}
    </div>
  );
}
