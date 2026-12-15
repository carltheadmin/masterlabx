import type { Locale } from "@/lib/i18n";

/** The original supplied KitHaus wordmark, presented consistently across the app. */
export const LOGO_SRC = "/brand/kithaus-wordmark.png";
export const LOGO_ALT = "KitHaus";

// The upload is a 1254px square transparent canvas. These measurements position
// the untouched image so its supplied lettering fills the compact wordmark box.
const IMAGE_WIDTH = 1254 / 341;
const LETTER_WIDTH = 1153 / 341;
const LEFT_OFFSET = 38 / 341;
const TOP_OFFSET = 410 / 341;

export function Logo({
  height = 26,
  className = "",
  priority = false,
}: {
  /** Display height of the supplied lettering, in pixels. */
  height?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-[4px] bg-transparent p-[3px] ${className}`} style={{ height: height + 6, width: height * LETTER_WIDTH + 6 }}>
      <span className="relative block h-full w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO_SRC}
          alt={LOGO_ALT}
          width={1254}
          height={1254}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="absolute max-w-none select-none"
          style={{
            width: `${height * IMAGE_WIDTH}px`,
            left: `${-height * LEFT_OFFSET}px`,
            top: `${-height * TOP_OFFSET}px`,
          }}
        />
      </span>
    </span>
  );
}

export function LogoByWidth({ width = 120, className = "" }: { width?: number; className?: string }) {
  return <Logo height={width / LETTER_WIDTH} className={className} />;
}

export function LogoLockup({ locale, height = 34 }: { locale: Locale; height?: number }) {
  return (
    <span className="flex flex-col gap-2">
      <Logo height={height} />
      <span className="font-[family-name:var(--font-display)] text-[9px] font-semibold uppercase tracking-[0.24em] text-faint">
        {locale === "fil" ? "Hub ng AI Mastery" : "Your Hub for AI Mastery"}
      </span>
    </span>
  );
}
