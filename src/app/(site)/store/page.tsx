import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getCategories, getCustomerOwnedProducts, getPublishedProducts } from "@/lib/data";
import { getAuthContext } from "@/lib/auth";
import { StoreBrowser } from "@/components/site/store-browser";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Store",
  description: "Explore Claude AI Skills for practical tasks and repeatable workflows. Find upcoming releases and securely access your delivered files."
};

type SearchParams = Promise<{ category?: string; sort?: string }>;

export default async function StorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const locale = await getLocale();
  const [auth, products, categories] = await Promise.all([getAuthContext(), getPublishedProducts(), getCategories()]);
  const ownership = auth ? await getCustomerOwnedProducts(auth.user.id, auth.emailVerified ? auth.user.email : null) : {};
  const initialCategory = params.category && categories.some((category) => category.slug === params.category) ? params.category : "all";
  const allowedSorts = ["newest", "price-asc", "price-desc", "az"] as const;
  const initialSort = allowedSorts.includes((params.sort ?? "") as (typeof allowedSorts)[number])
    ? ((params.sort ?? "newest") as (typeof allowedSorts)[number])
    : "newest";

  return (
    <>
      <PageHero
        eyebrow={locale === "fil" ? "Tindahan ng FlowSkill" : "FlowSkill Store"}
        title={locale === "fil" ? "Mga Claude AI Skill para sa trabaho at workflow" : "Find a Claude AI Skill for your workflow"}
        description={locale === "fil" ? "Mag-browse ng mga practical na Claude Skill at tingnan ang mga paparating na release." : "Browse practical Claude Skills for real tasks, plus upcoming releases from FlowSkill."}
      />

      <div className="container-x py-8 md:py-10">
        <StoreBrowser
          products={products}
          categories={categories}
          ownership={ownership}
          locale={locale}
          initialCategory={initialCategory}
          initialSort={initialSort}
        />
      </div>
    </>
  );
}
