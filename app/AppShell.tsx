"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import type { ReactNode } from "react";
import type { Product } from "../lib/catalog";
import type { StorefrontNavigationItem } from "../lib/storefront-navigation.server";
import type { PublicOffer } from "../lib/offers";
import type { DawnContentSection } from "../lib/admin/content-model";
import { META_PIXEL_BOOTSTRAP } from "../lib/meta-pixel";
import CommerceShell from "./CommerceShell";
import MetaPixel from "./MetaPixel";

export default function AppShell({
  children,
  products,
  navigation,
  offers,
  homeSections,
}: {
  children: ReactNode;
  products: Product[];
  navigation: StorefrontNavigationItem[];
  offers: PublicOffer[];
  homeSections: DawnContentSection[];
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <script
        id="dawn-meta-pixel"
        dangerouslySetInnerHTML={{ __html: META_PIXEL_BOOTSTRAP }}
      />
      <MetaPixel />
      <CommerceShell products={products} navigation={navigation} offers={offers} homeSections={homeSections}>{children}</CommerceShell>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-HQN684QX76" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-HQN684QX76');`}
      </Script>
    </>
  );
}
