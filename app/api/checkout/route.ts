export async function POST() {
  return Response.json(
    {
      error:
        "Ordering is not available during the browse-only preview. Cart and secure Shopify checkout are coming soon.",
    },
    {
      status: 503,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": "86400",
      },
    },
  );
}
