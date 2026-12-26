import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Clock3, Download, Star } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { formatDate, productPriceLabel } from "@/lib/format";
import { Logo } from "@/components/site/logo";

export function ProductCard({ product, locale, ownedOrderId }: { product: Product; locale: Locale; ownedOrderId?: string }) {
  const title = locale === "fil" && product.name_fil ? product.name_fil : product.name;
  const shortDesc = locale === "fil" && product.short_desc_fil ? product.short_desc_fil : product.short_desc;
  const categoryName = product.categories
    ? locale === "fil" && product.categories.name_fil ? product.categories.name_fil : product.categories.name_en
    : product.category;
  const price = productPriceLabel(product, locale, t(locale, "common.free"));
  const comingSoon = product.status === "coming_soon";
  const href = `/product/${product.slug}`;

  return (
    <article className="card card-hover group relative flex h-full min-w-0 flex-col overflow-hidden">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden border-b border-line/70 bg-elevated" aria-label={title}>
        {product.banner_path ? <ProductBanner path={product.banner_path} alt={product.banner_alt || title} /> : <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(184,148,62,0.16),transparent_70%)]"><Logo height={16} className="opacity-85" /></div>}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {comingSoon && <span className="badge badge-warn"><Clock3 size={9} /> Coming Soon</span>}
          {!comingSoon && product.is_featured && <span className="badge badge-orange"><Star size={9} fill="currentColor" /> Featured</span>}
          {!comingSoon && product.is_new && <span className="badge badge-neutral">New</span>}
          {!comingSoon && product.sales_count >= 3 && <span className="badge badge-info">Popular</span>}
          {product.is_free && <span className="badge badge-success">Free</span>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-faint">
          {categoryName && <span className="text-orange-light">{categoryName}</span>}
          {categoryName && <span aria-hidden>·</span>}
          <span>Claude Skill</span>
        </div>
        <h3 className="break-token text-[15.5px] font-bold leading-snug tracking-[-0.022em] text-paper">
          <Link href={href} className="transition-colors hover:text-orange-light">{title}</Link>
        </h3>
        <p className="break-token mt-2 line-clamp-3 min-h-[3.75rem] text-[12px] leading-relaxed text-muted">{shortDesc}</p>

        {comingSoon && product.expected_release_date && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] text-faint"><Clock3 size={11} className="text-orange-light" /> Expected {formatDate(product.expected_release_date, locale)}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-line/70 pt-4">
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.14em] text-faint">{comingSoon ? "Expected price" : t(locale, "common.price")}</p>
            <p className="mt-0.5 truncate font-[family-name:var(--font-display)] text-[17px] font-bold tracking-[-0.03em] text-paper">{price}</p>
          </div>
          {ownedOrderId ? (
            <Link href={`/account/orders/${ownedOrderId}`} className="btn btn-secondary btn-sm shrink-0" aria-label={`Access your files for ${title}`}>
              <Download size={12} /> Access files
            </Link>
          ) : comingSoon ? (
            <span className="btn btn-ghost btn-sm shrink-0 cursor-not-allowed opacity-75" aria-disabled="true"><Clock3 size={12} /> Coming soon</span>
          ) : (
            <Link href={href} className="btn btn-primary btn-sm shrink-0" aria-label={`View ${title}`}>
              {product.is_free ? "Get Skill" : "View Skill"} <ArrowRight size={12} />
            </Link>
          )}
        </div>
        {!comingSoon && ownedOrderId && <p className="mt-2 flex items-center gap-1 text-[10px] text-emerald-300"><BadgeCheck size={10} /> Already purchased</p>}
        {!comingSoon && product.is_free && !ownedOrderId && <p className="mt-2 flex items-center gap-1 text-[10px] text-faint"><Check size={10} className="text-orange-light" /> Manual review before delivery</p>}
      </div>
    </article>
  );
}

/** Supabase public banner. Uses img so the URL can also be swapped by admins. */
export function ProductBanner({ path, alt, className = "" }: { path: string; alt: string; className?: string }) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
  const src = path.startsWith("http") ? path : `${base}/storage/v1/object/public/banners/${path}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" decoding="async" className={`h-full w-full max-w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`} />
  );
}

export function EmptyProducts({ locale, adminHint = false }: { locale: Locale; adminHint?: boolean }) {
  return (
    <div className="surface flex flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-elevated text-orange-bright"><Check size={18} /></span>
      <h3 className="text-[17px] tracking-[-0.02em] text-paper">{locale === "fil" ? "Wala pang nailathalang Claude Skill" : "No Claude Skills published yet"}</h3>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">{locale === "fil" ? "Lalabas dito ang mga Skill kapag nailathala na ng FlowSkill." : "New Skills appear here as FlowSkill publishes them."}</p>
      {adminHint && <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-[11.5px] text-orange-light">{locale === "fil" ? "Pumunta sa Admin → Products para magdagdag ng Claude Skill." : "Open Admin → Products to add a Claude Skill."}</p>}
    </div>
  );
}
