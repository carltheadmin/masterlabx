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
}: {
  products: Product[];
  categories: Category[];
  locale: Locale;
  initialCategory: string;
  initialSort: Sort;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<Sort>(initialSort);
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const categorySlug = product.categories?.slug ?? "";
      if (category !== "all" && categorySlug !== category) return false;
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
      const priceOf = (product: Product) => (product.is_free ? 0 : Number(product.price_php ?? product.price_usd ?? 0));
      switch (sort) {
        case "price-asc":
          return priceOf(a) - priceOf(b);
        case "price-desc":
          return priceOf(b) - priceOf(a);
        case "az":
          return a.name.localeCompare(b.name);
        default:
          return new Date(b.published_at ?? b.created_at).getTime() - new Date(a.published_at ?? a.created_at).getTime();
      }
    });
  }, [products, query, category, sort, priceFilter]);

  const activeFilters = (category !== "all" ? 1 : 0) + (priceFilter !== "all" ? 1 : 0);

  function reset() {
    setQuery("");
    setCategory("all");
    setPriceFilter("all");
    setSort("newest");
  }

  return (
    <div>
      <div className="surface sticky top-[110px] z-20 p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(locale, "common.searchPlaceholder")}
              aria-label={t(locale, "common.search")}
              className="field pl-10!"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-faint hover:text-white"
                aria-label={t(locale, "common.resetFilters")}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="field flex-1 lg:w-[160px]"
              aria-label="Sort products"
            >
              <option value="newest">{locale === "fil" ? "Pinakabago" : "Newest"}</option>
              <option value="price-asc">{locale === "fil" ? "Presyo: mababa" : "Price: low to high"}</option>
              <option value="price-desc">{locale === "fil" ? "Presyo: mataas" : "Price: high to low"}</option>
              <option value="az">{locale === "fil" ? "A–Z" : "Name A–Z"}</option>
            </select>
            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              className="btn btn-secondary btn-sm lg:hidden"
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal size={14} />
              {activeFilters > 0 && <span className="text-lilac">({activeFilters})</span>}
            </button>
          </div>
        </div>

        <div className={`${filtersOpen ? "grid" : "hidden"} gap-2 pt-3 sm:grid-cols-2 lg:grid lg:grid-cols-[1fr_auto] lg:pt-3`}>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                category === "all" ? "border-purple-bright bg-[rgba(112,40,232,0.18)] text-white" : "border-line text-muted hover:text-white"
              }`}
            >
              {t(locale, "common.allCategories")}
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.slug)}
                className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                  category === item.slug
                    ? "border-purple-bright bg-[rgba(112,40,232,0.18)] text-white"
                    : "border-line text-muted hover:text-white"
                }`}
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
                className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                  priceFilter === value ? "border-purple-bright bg-[rgba(112,40,232,0.18)] text-white" : "border-line text-muted hover:text-white"
                }`}
              >
                {value === "all" ? (locale === "fil" ? "Lahat" : "All") : value === "free" ? t(locale, "common.free") : locale === "fil" ? "Bayad" : "Paid"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint" aria-live="polite">
          {filtered.length} {locale === "fil" ? (filtered.length === 1 ? "produkto" : "mga produkto") : filtered.length === 1 ? "product" : "products"}
        </p>
        {(query || activeFilters > 0) && (
          <button type="button" onClick={reset} className="text-[12px] text-lilac hover:text-white">
            {t(locale, "common.resetFilters")}
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="surface mt-4 flex flex-col items-center px-6 py-16 text-center">
          <Search size={22} className="text-purple-bright" />
          <h2 className="mt-4 text-[18px] text-white">{t(locale, "common.noResults")}</h2>
          <p className="mt-2 max-w-sm text-[13px] text-muted">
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
