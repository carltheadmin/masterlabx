import Link from "next/link";
import { ArrowRight, Check, Gift, ShoppingBag, Star, Video } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { productPriceLabel } from "@/lib/format";

export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const title = locale === "fil" && product.name_fil ? product.name_fil : product.name;
  const shortDesc = locale === "fil" && product.short_desc_fil ? product.short_desc_fil : product.short_desc;
  const categoryName = product.categories
    ? locale === "fil" && product.categories.name_fil
      ? product.categories.name_fil
      : product.categories.name_en
    : null;
  const price = productPriceLabel(product, locale, t(locale, "common.free"));

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link href={`/product/${product.slug}`} className="relative block aspect-video overflow-hidden bg-[#0d0b13]">
        {product.banner_path ? (
          <ProductBanner path={product.banner_path} alt={product.banner_alt || title} />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="h-10 w-auto opacity-60" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_featured && (
            <span className="badge badge-purple">
              <Star size={10} fill="currentColor" /> {t(locale, "common.featured")}
            </span>
          )}
          {product.is_new && <span className="badge badge-neutral">{t(locale, "common.new")}</span>}
          {product.is_free && <span className="badge badge-success">{t(locale, "common.free")}</span>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryName && (
          <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">{categoryName}</p>
        )}
        <h3 className="text-[17px] font-bold leading-snug text-white">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-lilac">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-muted">{shortDesc}</p>

        {!product.is_free && (
          <ul className="mt-4 space-y-1.5 text-[12px] text-muted">
            <li className="flex items-center gap-1.5">
              <Gift size={12} className="text-purple-bright" /> {locale === "fil" ? "May Masterprompt" : "Bonus Masterprompt included"}
            </li>
            <li className="flex items-center gap-1.5">
              <Video size={12} className="text-purple-bright" /> {locale === "fil" ? "May Full Video Guide" : "Full video guide included"}
            </li>
          </ul>
        )}

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line/80 pt-4">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-faint">{t(locale, "common.price")}</p>
            <p className="font-[family-name:var(--font-display)] text-[19px] font-bold text-white">{price}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/product/${product.slug}`} className="btn btn-secondary btn-sm">
              {t(locale, "common.viewProduct")}
            </Link>
            <Link href={`/checkout/${product.id}`} className="btn btn-primary btn-sm">
              {product.is_free ? t(locale, "checkout.claimFree") : t(locale, "common.buyNow")}
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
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
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
    />
  );
}

export function EmptyProducts({ locale, adminHint = false }: { locale: Locale; adminHint?: boolean }) {
  return (
    <div className="surface flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-elevated text-purple-bright">
        <ShoppingBag size={20} />
      </span>
      <h3 className="text-[18px] text-white">
        {locale === "fil" ? "Wala pang nailalathalang produkto" : "No products published yet"}
      </h3>
      <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">
        {locale === "fil"
          ? "Lalabas dito agad ang mga produkto kapag nailathala na sila sa admin dashboard. Walang pekeng produkto ang ipinapakita."
          : "Products appear here the moment they are published in the admin dashboard. Nothing is mocked or pre-filled."}
      </p>
      {adminHint && (
        <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-[12px] text-lilac">
          {locale === "fil"
            ? "Mag-log in bilang admin at pumunta sa Admin → Products → Add Product upang magsimula."
            : "Log in as the admin and open Admin → Products → Add Product to publish the first Claude Skill."}
        </p>
      )}
      <a
        href="https://discord.gg/JDd8y8dxzn"
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-secondary btn-sm mt-6"
      >
        {locale === "fil" ? "Tanungin sa Discord kung kailan" : "Ask on Discord when it drops"}
      </a>
    </div>
  );
}

export function IncludedList({ locale }: { locale: Locale }) {
  const items = [
    locale === "fil" ? "Ang Claude Skill file" : "The Claude Skill file",
    locale === "fil" ? "Bonus Masterprompt" : "Bonus Masterprompt",
    locale === "fil" ? "Kumpletong video guide" : "Full video guide",
  ];
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-[13px] text-muted">
          <Check size={14} className="mt-0.5 shrink-0 text-purple-bright" />
          {item}
        </li>
      ))}
    </ul>
  );
}
