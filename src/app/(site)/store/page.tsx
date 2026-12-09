import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getCategories, getPublishedProducts } from "@/lib/data";
import { getSiteContent } from "@/lib/settings";
import { StoreBrowser } from "@/components/site/store-browser";
import { HeroFacts, PageHero } from "@/components/site/page-hero";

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
    <>
      <PageHero
        eyebrow={locale === "fil" ? "Tindahan ng MasterLabX" : "MasterLabX Store"}
        title={content.store.title[locale]}
        description={content.store.description[locale]}
        aside={<HeroFacts locale={locale} />}
      />

      <div className="container-x py-8 md:py-10">
        <StoreBrowser
          products={products}
          categories={categories}
          locale={locale}
          initialCategory={initialCategory}
          initialSort={initialSort}
        />
      </div>
    </>
  );
}
