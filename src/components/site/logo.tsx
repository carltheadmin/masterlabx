import type { Locale } from "@/lib/i18n";

/**
 * The single source of truth for the MasterLabX logo.
 *
 * The artwork is the owner-supplied transparent PNG and it is never recoloured,
 * cropped, redrawn, retouched or placed on a hardcoded background. Every surface
 * that shows the brand mark goes through this component so the mark stays
 * identical across the marketing site, auth screens, account area, admin console
 * and transactional surfaces.
 *
 * The supplied file is a square canvas with a lot of transparent margin around
 * the lockup, so the mark is positioned inside a fixed-height, overflow-hidden
 * box by scaling the untouched image. Measured on the canvas, the artwork
 * occupies x 7.56%–93.44% and y 40.56%–58.89%; with the image rendered at
 * 5.4217 × height those bounds map to exactly the box below.
 */
export const LOGO_SRC = "/brand/masterlabx-official-logo.png";
export const LOGO_ALT = "MasterLabX";

const IMG = 5.4217; // image width, in multiples of the rendered lettering height
const BOX_W = 4.6627; // artwork width, same unit
const OFF_X = 0.4099; // distance from the image's left edge to the lettering
const OFF_Y = 2.1991; // distance from the image's top edge to the lettering

/** Wordmark lockup for navigation bars, footers and panels. */
export function Logo({
  height = 26,
  className = "",
  priority = false,
}: {
  /** Rendered height of the lettering, in pixels. */
  height?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={`relative block shrink-0 overflow-hidden ${className}`} style={{ height, width: height * BOX_W }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt={LOGO_ALT}
        width={900}
        height={900}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute max-w-none select-none"
        style={{
          width: `${height * IMG}px`,
          left: `${-height * OFF_X}px`,
          top: `${-height * OFF_Y}px`,
        }}
      />
    </span>
  );
}

/** Same mark, sized from its overall width instead of its height. */
export function LogoByWidth({ width = 120, className = "" }: { width?: number; className?: string }) {
  return <Logo height={width / BOX_W} className={className} />;
}

/** Full lockup with the brand tagline, used on auth screens and the footer. */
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
