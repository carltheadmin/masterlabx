import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-5 ${
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="h2 text-white">{title}</h2>
        {description && <p className="lede mt-4">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({ value, label, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="relative px-5 py-6 text-center sm:text-left">
      <p
        className={`font-[family-name:var(--font-display)] text-[clamp(1.8rem,3vw,2.5rem)] font-bold leading-none ${
          accent ? "text-lilac" : "text-white"
        }`}
      >
        {value}
      </p>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">{label}</p>
    </div>
  );
}

export function QuietLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-[12.5px] text-faint underline decoration-line underline-offset-4 transition-colors hover:text-lilac">
      {children}
    </a>
  );
}
