"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Product } from "../lib/catalog";
import type { StorefrontNavigationItem } from "../lib/storefront-navigation.server";
import CommerceShell from "./CommerceShell";

export default function AppShell({
  children,
  products,
  navigation,
}: {
  children: ReactNode;
  products: Product[];
  navigation: StorefrontNavigationItem[];
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return <CommerceShell products={products} navigation={navigation}>{children}</CommerceShell>;
}
