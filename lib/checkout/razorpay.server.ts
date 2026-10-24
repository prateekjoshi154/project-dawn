import "server-only";
import type { ShopifyCart } from "../shopify/cart.server";
import { magicCartPayload, encodeMagicSession } from "./razorpay-core";
import { getCheckoutPreference } from "./settings.server";

export const MAGIC_COOKIE = "dawn_magic_checkout";
export const MAGIC_SESSION_SECONDS = 60 * 60;

export function getMagicConfiguration(requireEnabled = true) {
  if (requireEnabled && process.env.RAZORPAY_MAGIC_ENABLED?.trim().toLowerCase() !== "true") return null;
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !/^rzp_(live|test)_[a-zA-Z0-9]+$/.test(keyId) || !secret) {
    throw new Error("Magic Checkout credentials are not configured.");
  }
  return { keyId, secret };
}

export async function magicRequest(path: string, keyId: string, body: unknown) {
  const response = await fetch(`https://api.razorpay.com/v1/${path}?key_id=${encodeURIComponent(keyId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    // Log only the endpoint and HTTP status; requests may contain cart tokens.
    console.warn(`Magic Checkout ${path} returned HTTP ${response.status}.`);
    throw new Error("Magic Checkout request failed.");
  }
  return response.json() as Promise<Record<string, unknown>>;
}

export async function createMagicCheckout(cart: ShopifyCart, sourceUrl: string) {
  // Default Native mode needs no Shopify Admin settings lookup or Razorpay work.
  if (process.env.RAZORPAY_MAGIC_ENABLED?.trim().toLowerCase() !== "true") return null;
  const preference = await getCheckoutPreference(new URL(sourceUrl).host);
  if (preference.provider !== "razorpay") return null;
  const configuration = getMagicConfiguration();
  if (!configuration) return null;
  // The documented SDK prefill accepts one code. Keep native checkout for
  // multiple codes rather than silently losing a shopper's discounts.
  const codes = cart.discountCodes.filter((code) => code.applicable).map((code) => code.code);
  if (codes.length > 1) return null;
  const checkout = await magicRequest("magic/checkout/shopify", configuration.keyId, magicCartPayload(cart));
  if (typeof checkout.shopify_checkout_id !== "string" || !checkout.shopify_checkout_id.startsWith("gid://shopify/Cart/")) {
    throw new Error("Invalid Magic Checkout response.");
  }
  const order = await magicRequest("magic/order/shopify", configuration.keyId, {
    shopify_checkout_id: checkout.shopify_checkout_id,
    analytics: { source_url: sourceUrl },
  });
  if (typeof order.order_id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(order.order_id)) {
    throw new Error("Invalid Magic order response.");
  }
  const session = await encodeMagicSession({
    orderId: order.order_id,
    cartId: cart.id,
    checkoutHost: new URL(cart.checkoutUrl).hostname,
    exp: Date.now() + MAGIC_SESSION_SECONDS * 1000,
  }, configuration.secret);
  return {
    session,
    options: { key: configuration.keyId, name: "DAWN", order_id: order.order_id,
      show_coupons: true, prefill: codes[0] ? { coupon_code: codes[0] } : {} },
  };
}
