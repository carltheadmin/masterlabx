import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getCategories, getCustomerOwnedProducts, getFaqs, getPublishedProducts } from "@/lib/data";
import { getAuthContext } from "@/lib/auth";
import { MarketplaceHome } from "@/components/site/marketplace-home";
import { ProductUpdatesSignup } from "@/components/site/product-updates-signup";

export const metadata: Metadata = {
  title: "FlowSkill — Claude AI Skills Marketplace",
  description: "Discover practical Claude AI Skills for work, creativity, and repeatable workflows. Browse, purchase securely, and revisit delivered files from My Orders.",
};

export default async function HomePage() {
  const [locale, auth, products, categories, faqs] = await Promise.all([
    getLocale(),
    getAuthContext(),
    getPublishedProducts(),
    getCategories(),
    getFaqs(5),
  ]);
  const ownership = auth ? await getCustomerOwnedProducts(auth.user.id, auth.emailVerified ? auth.user.email : null) : {};

  return (
    <MarketplaceHome products={products} categories={categories} locale={locale} ownership={ownership} faqs={faqs}>
      <ProductUpdatesSignup />
    </MarketplaceHome>
  );
}
