import { NextRequest, NextResponse } from "next/server";

import {
  CART_COOKIE_NAME,
  clearCartCookie,
  setCartCookie,
} from "@/lib/cart-cookie.server";
import { getCommerceFeatureFlags } from "@/lib/commerce-flags.server";
import {
  addShopifyCartLine,
  createShopifyCart,
  getShopifyCart,
  removeShopifyCartLine,
  ShopifyCartAvailabilityError,
  toCartView,
  updateShopifyCartLine,
} from "@/lib/shopify/cart.server";

export const runtime = "nodejs";

const DISABLED_RESPONSE = {
  error: "Cart is not available during the preview launch.",
};

function json(
  body: unknown,
  init?: ResponseInit,
) {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function buyerIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    undefined
  );
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function isPositiveQuantity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10
  );
}

function isShopifyId(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("gid://shopify/");
}

function errorResponse(error: unknown) {
  if (error instanceof ShopifyCartAvailabilityError) {
    return json(
      {
        error: error.message,
        cart: error.cart ? toCartView(error.cart) : null,
      },
      { status: 409 },
    );
  }

  console.error("Shopify cart request failed", error);
  return json(
    { error: "The cart could not be updated. Please try again." },
    { status: 502 },
  );
}

export async function GET(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json(DISABLED_RESPONSE, { status: 503 });
  }

  const cartId = request.cookies.get(CART_COOKIE_NAME)?.value;
  if (!cartId) {
    return json({ cart: null });
  }

  try {
    const cart = await getShopifyCart(cartId, buyerIp(request));
    if (!cart) {
      const response = json({ cart: null });
      clearCartCookie(response);
      return response;
    }

    return json({ cart: toCartView(cart) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json(DISABLED_RESPONSE, { status: 503 });
  }

  if (!isSameOrigin(request)) {
    return json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      merchandiseId?: unknown;
      quantity?: unknown;
    };
    const quantity = body.quantity ?? 1;

    if (!isShopifyId(body.merchandiseId) || !isPositiveQuantity(quantity)) {
      return json({ error: "Invalid cart item." }, { status: 400 });
    }

    const existingCartId = request.cookies.get(CART_COOKIE_NAME)?.value;
    let cart = existingCartId
      ? await getShopifyCart(existingCartId, buyerIp(request))
      : null;

    if (cart) {
      cart = await addShopifyCartLine(
        cart.id,
        body.merchandiseId,
        quantity,
        buyerIp(request),
      );
    } else {
      cart = await createShopifyCart(
        body.merchandiseId,
        quantity,
        buyerIp(request),
      );
    }

    const response = json({ cart: toCartView(cart) }, { status: 201 });
    setCartCookie(response, cart.id);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json(DISABLED_RESPONSE, { status: 503 });
  }

  if (!isSameOrigin(request)) {
    return json({ error: "Invalid request origin." }, { status: 403 });
  }

  const cartId = request.cookies.get(CART_COOKIE_NAME)?.value;
  if (!cartId) {
    return json({ error: "Cart not found." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      lineId?: unknown;
      quantity?: unknown;
    };

    if (!isShopifyId(body.lineId) || !isPositiveQuantity(body.quantity)) {
      return json({ error: "Invalid cart update." }, { status: 400 });
    }

    const cart = await updateShopifyCartLine(
      cartId,
      body.lineId,
      body.quantity,
      buyerIp(request),
    );
    return json({ cart: toCartView(cart) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  if (!getCommerceFeatureFlags(request).cartEnabled) {
    return json(DISABLED_RESPONSE, { status: 503 });
  }

  if (!isSameOrigin(request)) {
    return json({ error: "Invalid request origin." }, { status: 403 });
  }

  const cartId = request.cookies.get(CART_COOKIE_NAME)?.value;
  if (!cartId) {
    return json({ error: "Cart not found." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as { lineId?: unknown };
    if (!isShopifyId(body.lineId)) {
      return json({ error: "Invalid cart item." }, { status: 400 });
    }

    const cart = await removeShopifyCartLine(
      cartId,
      body.lineId,
      buyerIp(request),
    );
    return json({ cart: toCartView(cart) });
  } catch (error) {
    return errorResponse(error);
  }
}
