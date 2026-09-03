import type { Metadata } from "next";
import { Manrope, Noto_Serif_Devanagari, Source_Serif_4 } from "next/font/google";
import AppShell from "./AppShell";
import { getStorefrontProducts } from "../lib/storefront-catalog.server";
import { getStorefrontNavigation } from "../lib/storefront-navigation.server";
import { getStorefrontOffers } from "../lib/storefront-offers.server";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const manrope = Manrope({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-manrope",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-source-serif",
  display: "swap",
});

const devanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["500", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DAWN — Originals for Everyday India",
    template: "%s · DAWN",
  },
  description: "A temporary working concept for an original Pan-India streetwear label.",
  icons: {
    icon: [
      { url: "/images/dawn-sunrise-white.svg", type: "image/svg+xml" },
      { url: "/images/dawn-sunrise-white.png", type: "image/png" },
    ],
    shortcut: "/images/dawn-sunrise-white.svg",
  },
  openGraph: {
    title: "DAWN — Originals for Everyday India",
    description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1776, height: 887, alt: "DAWN — Originals for Everyday India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DAWN — Originals for Everyday India",
    description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
    images: ["/og.png"],
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [products, navigation, offers] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontNavigation(),
    getStorefrontOffers(),
  ]);

  return (
    <html lang="en-IN">
      <body className={`${manrope.variable} ${sourceSerif.variable} ${devanagari.variable} font-system`}><AppShell products={products} navigation={navigation} offers={offers}>{children}</AppShell></body>
    </html>
  );
}
