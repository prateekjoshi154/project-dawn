"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Product } from "../lib/catalog";
import CommerceShell from "./CommerceShell";

export default function AppShell({
  children,
  products,
}: {
  children: ReactNode;
  products: Product[];
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return <CommerceShell products={products}>{children}</CommerceShell>;
}
