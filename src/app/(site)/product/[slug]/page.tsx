import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCustomerOwnedProducts, getProductBySlug, getPublishedProducts } from "@/lib/data";
import { getLocale } from "@/lib/locale";
import { getAuthContext } from "@/lib/auth";
import { ProductDetail } from "@/components/site/product-detail";
import { bannerUrl } from "@/lib/format";

const loadProduct = cache(getProductBySlug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return { title: "Product not found" };
  const image = bannerUrl(product.banner_path);
  return {
    title: product.name,
    description: product.short_desc,
    openGraph: {
      title: `${product.name} · FlowSkill`,
      description: product.short_desc,
      images: image ? [image] : ["/opengraph-image.png"],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, locale, auth, all] = await Promise.all([loadProduct(slug), getLocale(), getAuthContext(), getPublishedProducts()]);
  if (!product || !["published", "coming_soon"].includes(product.status)) notFound();
  const ownership = auth ? await getCustomerOwnedProducts(auth.user.id, auth.emailVerified ? auth.user.email : null) : {};

  const related = all
    .filter((item) => item.id !== product.id)
    .sort((a, b) => {
      const aMatch = a.category_id === product.category_id ? 1 : 0;
      const bMatch = b.category_id === product.category_id ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  return <ProductDetail product={product} locale={locale} related={related} authenticated={Boolean(auth)} ownedOrderId={ownership[product.id]} />;
}
