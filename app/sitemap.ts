import type { MetadataRoute } from "next";
import { getStorefrontProducts } from "@/lib/storefront-catalog.server";
import { getStorefrontNavigation } from "@/lib/storefront-navigation.server";
import { tShirtDepartment } from "@/lib/brand-structure";
import { absoluteUrl } from "@/lib/seo";

const staticPaths = [
  "/",
  "/shop",
  "/shop/t-shirts",
  ...tShirtDepartment().lines.flatMap((line) => (line.href ? [line.href] : [])),
  "/shop/hoodies",
  "/studio",
  "/story",
  "/idea",
  "/collections/afterlight",
  "/help/size-guide",
  "/about",
  "/privacy-policy",
  "/terms-and-conditions",
  "/return-exchange-policy",
  "/shipping-policy",
  "/contact-us",
  "/track-order",
];

function publicPath(value: string) {
  if (!value.startsWith("/")) return null;
  const path = value.split(/[?#]/, 1)[0];
  if (!path || path.startsWith("/admin") || path.startsWith("/api") || path === "/cart") return null;
  return path;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, navigation] = await Promise.all([
    getStorefrontProducts(),
    getStorefrontNavigation(),
  ]);
  const paths = new Set(staticPaths);

  for (const product of products) {
    paths.add(`/products/${product.slug}`);
    for (const collection of product.collections ?? []) {
      paths.add(`/shop/${collection.handle}`);
    }
  }
  for (const item of navigation) {
    const path = publicPath(item.url);
    if (path) paths.add(path);
  }

  return Array.from(paths, (path) => ({
    url: absoluteUrl(path),
    changeFrequency: path.startsWith("/products/") || path.startsWith("/shop") ? "daily" : "weekly",
    priority: path === "/" ? 1 : path.startsWith("/products/") ? 0.8 : 0.6,
  }));
}
