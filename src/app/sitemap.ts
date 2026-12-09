import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { getPublishedProducts } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl;
  const staticRoutes = ["", "/store", "/how-it-works", "/faq", "/contact", "/legal/terms", "/legal/privacy", "/legal/refund", "/legal/license"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path === "/store" ? 0.9 : 0.7,
    })
  );

  let products: MetadataRoute.Sitemap = [];
  try {
    const items = await getPublishedProducts();
    products = items.map((product) => ({
      url: `${base}/product/${product.slug}`,
      lastModified: new Date(product.updated_at ?? product.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    products = [];
  }

  return [...staticRoutes, ...products];
}
