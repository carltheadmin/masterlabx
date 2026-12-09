"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n";

export function LanguageSwitcher({ locale }: { locale: Locale; compact?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5"
      role="group"
      aria-label="Language"
    >
      {locales.map((item) => {
        const active = locale === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => choose(item)}
            disabled={pending}
            aria-pressed={active}
            className={`rounded-full px-2.5 py-[3px] text-[10.5px] font-semibold uppercase tracking-[0.08em] transition-colors ${
              active
                ? "bg-white/[0.1] text-white shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]"
                : "text-faint hover:text-white"
            }`}
          >
            {pending && active ? <Loader2 size={10} className="animate-spin" /> : item === "en" ? "EN" : "FIL"}
          </button>
        );
      })}
    </div>
  );
}
