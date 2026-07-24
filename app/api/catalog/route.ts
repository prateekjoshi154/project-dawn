import { getStorefrontCatalog } from "../../../lib/catalog-service";

export const runtime = "edge";

export async function GET() {
  const catalog = await getStorefrontCatalog();

  return Response.json(
    {
      products: catalog.products,
      currency: "INR",
      source: catalog.source,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
