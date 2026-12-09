import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/instrument-serif/latin-400.css";
import "./globals.css";
import { publicEnv } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "MasterLabX — Your Hub for AI Mastery",
    template: "%s · MasterLabX",
  },
  description:
    "The cheapest Claude Skills store. Affordable Claude Skills for real workflows and trending niches, with a bonus Masterprompt and full video guide in every paid purchase.",
  applicationName: "MasterLabX",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png" }],
  },
  openGraph: {
    type: "website",
    siteName: "MasterLabX",
    title: "MasterLabX — The Cheapest Claude Skills Store",
    description:
      "Affordable Claude Skills with a bonus Masterprompt and full video guide included. Manual payment review and Gmail delivery.",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "MasterLabX" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MasterLabX — Your Hub for AI Mastery",
    description: "Affordable Claude Skills with a bonus Masterprompt and full video guide included.",
    images: ["/opengraph-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#060509",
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
