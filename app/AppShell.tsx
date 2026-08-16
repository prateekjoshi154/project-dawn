"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Product } from "../lib/catalog";
import type { StorefrontNavigationItem } from "../lib/storefront-navigation.server";
import type { PublicOffer } from "../lib/offers";
import CommerceShell from "./CommerceShell";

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

  return <CommerceShell products={products} navigation={navigation} offers={offers}>{children}</CommerceShell>;
}
