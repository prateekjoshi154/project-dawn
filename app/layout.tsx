import type { Metadata } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import AppShell from "./AppShell";
import { getStorefrontProducts } from "../lib/storefront-catalog.server";
import { getStorefrontNavigation } from "../lib/storefront-navigation.server";
import { getStorefrontOffers } from "../lib/storefront-offers.server";
import { getStorefrontContent } from "../lib/storefront-content.server";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DAWN — Originals for Everyday India",
    template: "%s · DAWN",
  },
  description: "Original streetwear made for everyday India.",
  icons: {
    icon: [
      { url: "/images/dawn-chrome-512.png", type: "image/png", sizes: "512x512" },
      { url: "/images/dawn-chrome.svg", type: "image/svg+xml" },
    ],
    shortcut: "/images/dawn-chrome-512.png",
    apple: "/images/dawn-chrome-512.png",
  },
  openGraph: {
    title: "DAWN — Originals for Everyday India",
    description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/images/editorial/hero-dawn.webp", width: 1672, height: 941, alt: "DAWN originals for everyday India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DAWN — Originals for Everyday India",
    description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
    images: ["/images/editorial/hero-dawn.webp"],
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [products, navigation, offers, homeSections] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontNavigation(),
    getStorefrontOffers(),
    getStorefrontContent("home"),
  ]);

  return (
    <html lang="en-IN">
      <body className={`${manrope.variable} ${sourceSerif.variable} font-system`}>
        <AppShell products={products} navigation={navigation} offers={offers} homeSections={homeSections}>{children}</AppShell>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-HQN684QX76" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-HQN684QX76');`}
        </Script>
      </body>
    </html>
  );
}
