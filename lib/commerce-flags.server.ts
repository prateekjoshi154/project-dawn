import "server-only";

function isEnabled(name: string): boolean {
  return process.env[name]?.trim().toLowerCase() === "true";
}

function isCloudflarePreviewRequest(request?: Request): boolean {
  if (!request) {
    return false;
  }

  const hostname = new URL(request.url).hostname.toLowerCase();

  return hostname.endsWith("-dawn-clothing.dawnclothing.workers.dev");
}

export function getCommerceFeatureFlags(request?: Request) {
  const previewEnabled = isCloudflarePreviewRequest(request);
  const cartEnabled = previewEnabled || isEnabled("SHOPIFY_CART_ENABLED");

  return {
    cartEnabled,
    checkoutEnabled:
      previewEnabled ||
      (cartEnabled && isEnabled("SHOPIFY_CHECKOUT_ENABLED")),
  };
}
