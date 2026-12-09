import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/store", "/product/", "/how-it-works", "/faq", "/contact", "/legal/"],
        disallow: ["/admin", "/account", "/api/", "/checkout", "/login", "/register", "/reset-password", "/forgot-password", "/verify-email", "/auth/"],
      },
    ],
    sitemap: `${publicEnv.siteUrl}/sitemap.xml`,
  };
}
