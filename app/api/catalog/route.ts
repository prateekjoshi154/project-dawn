import { products } from "../../../lib/catalog";

export const runtime = "edge";

export async function GET() {
  return Response.json(
    {
      products,
      currency: "INR",
      placeholder: true,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
