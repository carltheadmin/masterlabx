import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/plus-jakarta-sans";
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
    default: "FlowSkill — Workflow Automation Skills",
    template: "%s · FlowSkill",
  },
  description:
    "Practical workflow automation resources and Claude Skills, with a bonus Masterprompt and full video guide included in every paid purchase.",
  applicationName: "FlowSkill",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "FlowSkill",
    title: "FlowSkill — Workflow Automation Skills",
    description:
      "Explore practical Claude Skills and workflow resources. Every paid purchase includes a bonus Masterprompt and full video guide.",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "FlowSkill" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowSkill — Workflow Automation Skills",
    description: "Practical workflow resources and Claude Skills with a full video guide included.",
    images: ["/opengraph-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0D0D0D",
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
