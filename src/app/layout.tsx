import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/instrument-serif/latin-400.css";
import "./globals.css";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "KitHaus — Your Hub for AI Mastery",
    template: "%s · KitHaus",
  },
  description:
    "The cheapest Claude Skills store. Affordable Claude Skills for real workflows and trending niches, with a bonus Masterprompt and full video guide in every paid purchase.",
  applicationName: "KitHaus",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "KitHaus",
    title: "KitHaus — The Cheapest Claude Skills Store",
    description:
      "Affordable Claude Skills with a bonus Masterprompt and full video guide included. Manual payment review and Gmail delivery.",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "KitHaus" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "KitHaus — Your Hub for AI Mastery",
    description: "Affordable Claude Skills with a bonus Masterprompt and full video guide included.",
    images: ["/opengraph-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FFF9F0",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
