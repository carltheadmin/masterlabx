"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/components/site/product-card";

type Sort = "newest" | "price-asc" | "price-desc" | "az";

export function StoreBrowser({
  products,
  categories,
  locale,
  initialCategory,
  initialSort,
  ownership = {},
}: {
  products: Product[];
  categories: Category[];
  locale: Locale;
  initialCategory: string;
  initialSort: Sort;
  ownership?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<Sort>(initialSort);
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "coming_soon">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const categorySlug = product.categories?.slug ?? "";
      if (category !== "all" && categorySlug !== category) return false;
      if (statusFilter !== "all" && product.status !== statusFilter) return false;
      if (priceFilter === "free" && !product.is_free) return false;
      if (priceFilter === "paid" && product.is_free) return false;
      if (!needle) return true;
      const haystack = [
        product.name,
        product.name_fil,
        product.short_desc,
        product.short_desc_fil,
        product.full_desc,
        product.categories?.name_en ?? "",
        product.categories?.name_fil ?? "",
        ...product.features,
        ...product.features_fil,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    return [...list].sort((a, b) => {
      const priceOf = (product: Product) =>
        product.is_free ? 0 : Number(product.price_php ?? product.price_usd ?? 0);
      switch (sort) {
        case "price-asc":
          return priceOf(a) - priceOf(b);
        case "price-desc":
          return priceOf(b) - priceOf(a);
        case "az":
          return a.name.localeCompare(b.name);
        default:
          return (
            new Date(b.published_at ?? b.created_at).getTime() -
            new Date(a.published_at ?? a.created_at).getTime()
          );
      }
    });
  }, [products, query, category, sort, priceFilter, statusFilter]);

  const activeFilters = (category !== "all" ? 1 : 0) + (priceFilter !== "all" ? 1 : 0) + (statusFilter !== "all" ? 1 : 0);

  function reset() {
    setQuery("");
    setCategory("all");
    setPriceFilter("all");
    setStatusFilter("all");
    setSort("newest");
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="panel sticky top-[calc(var(--header-h)-1px)] z-20 rounded-2xl! p-2.5 backdrop-blur-xl sm:p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(locale, "common.searchPlaceholder")}
              aria-label={t(locale, "common.search")}
              className="field h-10 pl-10! text-[13px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-faint transition-colors hover:text-paper"
                aria-label={t(locale, "common.resetFilters")}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="field h-10 flex-1 text-[12.5px] lg:w-[176px]"
              aria-label="Sort products"
            >
              <option value="newest">{locale === "fil" ? "Pinakabago" : "Newest first"}</option>
              <option value="price-asc">{locale === "fil" ? "Presyo: mababa" : "Price: low to high"}</option>
              <option value="price-desc">{locale === "fil" ? "Presyo: mataas" : "Price: high to low"}</option>
              <option value="az">{locale === "fil" ? "A–Z" : "Name A–Z"}</option>
            </select>
            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              className="btn btn-secondary h-10 px-3! lg:hidden"
              aria-expanded={filtersOpen}
              aria-controls="store-filters"
            >
              <SlidersHorizontal size={15} />
              {activeFilters > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-paper">
                  {activeFilters}
                </span>
              )}
            </button>
          </div>
        </div>

        <div
          id="store-filters"
          className={`${filtersOpen ? "flex" : "hidden"} flex-col gap-2.5 border-t border-line/70 pt-3 lg:flex lg:flex-row lg:items-center lg:justify-between lg:border-0 lg:pt-2.5`}
        >
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setCategory("all")} className="chip" data-active={category === "all"}>
              {t(locale, "common.allCategories")}
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.slug)}
                className="chip"
                data-active={category === item.slug}
              >
                {locale === "fil" && item.name_fil ? item.name_fil : item.name_en}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {(["all", "free", "paid"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPriceFilter(value)}
                className="chip"
                data-active={priceFilter === value}
              >
                {value === "all"
                  ? locale === "fil"
                    ? "Lahat"
                    : "All"
                  : value === "free"
                    ? t(locale, "common.free")
                    : locale === "fil"
                      ? "Bayad"
                      : "Paid"}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {(["all", "published", "coming_soon"] as const).map((value) => (
              <button key={value} type="button" onClick={() => setStatusFilter(value)} className="chip" data-active={statusFilter === value}>
                {value === "all" ? (locale === "fil" ? "Lahat" : "All") : value === "published" ? (locale === "fil" ? "Available" : "Available") : (locale === "fil" ? "Paparating" : "Coming Soon")}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-b border-line/70 pb-3">
        <p className="text-[11.5px] uppercase tracking-[0.1em] text-faint" aria-live="polite">
          <span className="font-semibold text-muted">{filtered.length}</span>{" "}
          {locale === "fil"
            ? filtered.length === 1
              ? "produkto"
              : "mga produkto"
            : filtered.length === 1
              ? "product"
              : "products"}
        </p>
        {(query || activeFilters > 0) && (
          <button
            type="button"
            onClick={reset}
            className="text-[11.5px] font-medium text-orange-light transition-colors hover:text-paper"
          >
            {t(locale, "common.resetFilters")}
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid-stack mt-4 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} ownedOrderId={ownership[product.id]} />
          ))}
        </div>
      ) : (
        <div className="surface mt-4 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-elevated text-orange-bright">
            <Search size={19} />
          </span>
          <h2 className="mt-4 text-[17px] tracking-[-0.02em] text-paper">{t(locale, "common.noResults")}</h2>
          <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
            {products.length === 0
              ? locale === "fil"
                ? "Wala pang nailalathalang produkto sa tindahan. Bumalik muli o magtanong sa Discord."
                : "No products are published yet. Check back soon or ask on Discord."
              : locale === "fil"
                ? "Subukang ibahin ang keyword, niche, o filter."
                : "Try a different keyword, niche, or filter."}
          </p>
          <button type="button" onClick={reset} className="btn btn-secondary btn-sm mt-5">
            {t(locale, "common.resetFilters")}
          </button>
        </div>
      )}
    </div>
  );
}
