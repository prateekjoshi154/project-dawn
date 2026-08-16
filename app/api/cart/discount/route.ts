import { NextRequest, NextResponse } from "next/server";

import { CART_COOKIE_NAME } from "@/lib/cart-cookie.server";
import { getCommerceFeatureFlags } from "@/lib/commerce-flags.server";
import {
  getShopifyCart,
  toCartView,
  updateShopifyCartDiscountCodes,
} from "@/lib/shopify/cart.server";

export const runtime = "nodejs";

function json(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function buyerIp(request: NextRequest) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    undefined
  );
}

function normalizeCode(value: unknown) {
  if (typeof value !== "string") return null;
  const code = value.trim().toLocaleUpperCase("en-IN");
  if (!code || code.length > 50 || /[\u0000-\u001f\u007f]/.test(code)) return null;
  return code;
}

async function requireCart(request: NextRequest) {
  const cartId = request.cookies.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return null;
  return getShopifyCart(cartId, buyerIp(request));
}

export async function POST(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json({ error: "Cart is not available during the preview launch." }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
    return json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const code = normalizeCode(((await request.json()) as { code?: unknown }).code);
    if (!code) return json({ error: "Enter a valid discount code." }, { status: 400 });
    const current = await requireCart(request);
    if (!current) return json({ error: "Add an item before applying a discount." }, { status: 404 });

    const existingCodes = current.discountCodes
      .filter((discount) => discount.applicable)
      .map((discount) => discount.code);
    const alreadyApplied = existingCodes.some(
      (existing) => existing.toLocaleUpperCase("en-IN") === code,
    );
    if (alreadyApplied) {
      return json({ cart: toCartView(current), message: "Discount code already applied." });
    }

    const codes = Array.from(new Set([...existingCodes, code])).slice(0, 5);
    const updated = await updateShopifyCartDiscountCodes(
      current.id,
      codes,
      buyerIp(request),
    );
    const applicable = updated.discountCodes.some(
      (discount) =>
        discount.applicable &&
        discount.code.toLocaleUpperCase("en-IN") === code,
    );
    if (!applicable) {
      const restored = await updateShopifyCartDiscountCodes(
        current.id,
        existingCodes,
        buyerIp(request),
      );
      return json(
        { error: "Discount code is not applicable to this bag.", cart: toCartView(restored) },
        { status: 422 },
      );
    }

    return json({ cart: toCartView(updated), message: "Discount applied successfully." });
  } catch (error) {
    console.error("Shopify discount request failed", error);
    return json({ error: "Discount could not be applied. Please try again." }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json({ error: "Cart is not available during the preview launch." }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
    return json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const code = normalizeCode(((await request.json()) as { code?: unknown }).code);
    if (!code) return json({ error: "Invalid discount code." }, { status: 400 });
    const current = await requireCart(request);
    if (!current) return json({ error: "Your bag is empty." }, { status: 404 });
    const remainingCodes = current.discountCodes
      .filter(
        (discount) =>
          discount.applicable &&
          discount.code.toLocaleUpperCase("en-IN") !== code,
      )
      .map((discount) => discount.code);
    const updated = await updateShopifyCartDiscountCodes(
      current.id,
      remainingCodes,
      buyerIp(request),
    );
    return json({ cart: toCartView(updated), message: "Discount removed." });
  } catch (error) {
    console.error("Shopify discount removal failed", error);
    return json({ error: "Discount could not be removed. Please try again." }, { status: 502 });
  }
}
