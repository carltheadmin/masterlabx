import type { Locale } from "@/lib/i18n";

/** The supplied transparent FlowSkill wordmark, used as-is throughout the app. */
export const LOGO_SRC = "/brand/flowskill-wordmark.png";
export const LOGO_ALT = "FlowSkill";

// The source PNG has generous transparent margins. Crop only that empty canvas
// so the untouched artwork sits at a useful header size; its pixels and aspect
// ratio remain unchanged.
const CANVAS_WIDTH = 2191;
const CANVAS_HEIGHT = 718;
const ART_WIDTH = 1633;
const ART_HEIGHT = 230;
const ART_LEFT = 299;
const ART_TOP = 222;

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
    <span className={`relative block shrink-0 overflow-hidden bg-transparent ${className}`} style={{ height, width: (height * ART_WIDTH) / ART_HEIGHT }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt={LOGO_ALT}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute max-w-none select-none"
        style={{
          width: `${(height * CANVAS_WIDTH) / ART_HEIGHT}px`,
          height: `${(height * CANVAS_HEIGHT) / ART_HEIGHT}px`,
          left: `${(-height * ART_LEFT) / ART_HEIGHT}px`,
          top: `${(-height * ART_TOP) / ART_HEIGHT}px`,
        }}
      />
    </span>
  );
}

export function LogoByWidth({ width = 180, className = "" }: { width?: number; className?: string }) {
  return <Logo height={(width * ART_HEIGHT) / ART_WIDTH} className={className} />;
}

export function LogoLockup({ locale, height = 34 }: { locale: Locale; height?: number }) {
  return (
    <span className="flex flex-col gap-2">
      <Logo height={height} />
      <span className="font-[family-name:var(--font-display)] text-[9px] font-semibold uppercase tracking-[0.24em] text-faint">
        {locale === "fil" ? "Obsidian Gold" : "Obsidian Gold"}
      </span>
    </span>
  );
}
