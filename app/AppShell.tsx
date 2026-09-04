"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Product } from "../lib/catalog";
import type { StorefrontNavigationItem } from "../lib/storefront-navigation.server";
import type { PublicOffer } from "../lib/offers";
import { META_PIXEL_BOOTSTRAP } from "../lib/meta-pixel";
import CommerceShell from "./CommerceShell";
import MetaPixel from "./MetaPixel";

export default function AppShell({
  children,
  products,
  navigation,
  offers,
}: {
  children: ReactNode;
  products: Product[];
  navigation: StorefrontNavigationItem[];
  offers: PublicOffer[];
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
      <CommerceShell products={products} navigation={navigation} offers={offers}>{children}</CommerceShell>
    </>
  );
}
