import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getCategories, getPublishedProducts } from "@/lib/data";
import { getSiteContent } from "@/lib/settings";
import { StoreBrowser } from "@/components/site/store-browser";

export const metadata: Metadata = {
  title: "Store",
  description: "Browse affordable Claude Skills by niche, with a bonus Masterprompt and full video guide in every paid purchase.",
};

type SearchParams = Promise<{ category?: string; sort?: string }>;

export default async function StorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const locale = await getLocale();
  const [content, products, categories] = await Promise.all([getSiteContent(), getPublishedProducts(), getCategories()]);
  const initialCategory = params.category && categories.some((category) => category.slug === params.category) ? params.category : "all";
  const allowedSorts = ["newest", "price-asc", "price-desc", "az"] as const;
  const initialSort = allowedSorts.includes((params.sort ?? "") as (typeof allowedSorts)[number])
    ? ((params.sort ?? "newest") as (typeof allowedSorts)[number])
    : "newest";

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full opacity-40 blur-[110px]"
        style={{ background: "radial-gradient(ellipse, rgba(112,40,232,0.22), transparent 70%)" }}
      />
      <div className="container-x relative py-12 md:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">MasterLabX Store</p>
          <h1 className="h1 text-white">{content.store.title[locale]}</h1>
          <p className="lede mt-4">{content.store.description[locale]}</p>
        </div>
        <div className="mt-10">
          <StoreBrowser
            products={products}
            categories={categories}
            locale={locale}
            initialCategory={initialCategory}
            initialSort={initialSort}
          />
        </div>
      </div>
    </div>
  );
}
