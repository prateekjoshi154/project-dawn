import type { Metadata } from "next";
import { headers } from "next/headers";
import CommerceShell from "./CommerceShell";
import { getStorefrontCatalog } from "../lib/catalog-service";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  return {
    metadataBase: new URL(origin),
    title: {
      default: "DAWN — Originals for Everyday India",
      template: "%s · DAWN",
    },
    description: "A temporary working concept for an original Pan-India streetwear label.",
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    openGraph: {
      title: "DAWN — Originals for Everyday India",
      description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
      type: "website",
      locale: "en_IN",
      images: [{ url: `${origin}/og.png`, width: 1776, height: 887, alt: "DAWN — Originals for Everyday India" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "DAWN — Originals for Everyday India",
      description: "Drop 001: original graphics and heavyweight essentials for everyday India.",
      images: [`${origin}/og.png`],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { products } = await getStorefrontCatalog();

  return (
    <html lang="en-IN">
      <body><CommerceShell products={products}>{children}</CommerceShell></body>
    </html>
  );
}
