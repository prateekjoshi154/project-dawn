import { NextResponse } from "next/server";

import { getShopifyCatalogPage } from "@/lib/shopify/catalog.server";

export const runtime = "nodejs";

function json(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET() {
  try {
    const page = await getShopifyCatalogPage();
    const variants = page.products.nodes.flatMap((product) =>
      product.variants.nodes.map((variant) => ({
        id: variant.id,
        availableForSale: variant.availableForSale,
        quantityAvailable: variant.quantityAvailable,
      })),
    );

    return json({ variants });
  } catch (error) {
    console.error("Shopify availability refresh failed", error);
    return json(
      { error: "Live product availability could not be checked." },
      { status: 502 },
    );
  }
}
