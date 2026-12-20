import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getCategories, getFaqs, getFeaturedProducts, getLatestProducts } from "@/lib/data";
import { getSiteContent } from "@/lib/settings";
import {
  BonusSection,
  FaqPreview,
  FeaturedProducts,
  Hero,
  HowItWorks,
  LatestProducts,
  TrendingNiches,
  TrustBand,
  WhyChooseUs,
} from "@/components/site/home-sections";
import { ContactSection } from "@/components/site/contact-section";
import { ProductUpdatesSignup } from "@/components/site/product-updates-signup";

export const metadata: Metadata = {
  title: "KitHaus — The Cheapest Claude Skills Store",
  description:
    "Affordable Claude Skills for real workflows and trending niches. Every paid purchase includes a bonus Masterprompt and full video guide.",
};

export default async function HomePage() {
  const locale = await getLocale();
  const [content, featured, latest, categories, faqs] = await Promise.all([
    getSiteContent(),
    getFeaturedProducts(4),
    getLatestProducts(3),
    getCategories(),
    getFaqs(6),
  ]);

  return (
    <>
      <Hero locale={locale} content={content} featured={featured.length ? featured : latest} />
      <TrustBand locale={locale} content={content} />
      <FeaturedProducts locale={locale} content={content} products={featured} />
      <LatestProducts locale={locale} content={content} products={latest} />
      <TrendingNiches locale={locale} content={content} categories={categories.filter((category) => category.is_trending)} />
      <BonusSection locale={locale} content={content} />
      <HowItWorks locale={locale} content={content} />
      <WhyChooseUs locale={locale} content={content} />
      <FaqPreview locale={locale} content={content} faqs={faqs} />
      <ProductUpdatesSignup />
      <ContactSection locale={locale} content={content} />
    </>
  );
}
