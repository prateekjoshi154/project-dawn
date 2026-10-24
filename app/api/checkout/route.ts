import { NextRequest, NextResponse } from "next/server";
import { CART_COOKIE_NAME } from "../../../lib/cart-cookie.server";
import { getCommerceFeatureFlags } from "../../../lib/commerce-flags.server";
import { createMagicCheckout, MAGIC_COOKIE, MAGIC_SESSION_SECONDS } from "../../../lib/checkout/razorpay.server";
import {
  getShopifyCart,
  toCartView,
} from "../../../lib/shopify/cart.server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const { cartEnabled, checkoutEnabled } =
    getCommerceFeatureFlags(request);
  if (!cartEnabled || !checkoutEnabled) {
    return json(
      {
        error:
          "Secure checkout is not open yet. Please continue browsing the preview.",
      },
      503,
    );
  }

  if (!isSameOrigin(request)) {
    return json({ error: "Invalid checkout request." }, 403);
  }

  const cartId = request.cookies.get(CART_COOKIE_NAME)?.value;
  if (!cartId) {
    return json({ error: "Your bag is empty." }, 400);
  }

  try {
    const cart = await getShopifyCart(cartId, getBuyerIp(request));
    if (!cart) {
      return json({ error: "Your bag is empty.", cart: null }, 400);
    }

    const cartView = toCartView(cart);
    if (cartView.totalQuantity <= 0 || cartView.lines.length === 0) {
      return json({ error: "Your bag is empty.", cart: cartView }, 400);
    }

    const hasUnavailableLine = cart.lines.nodes.some(
      (line) =>
        line.quantity <= 0 ||
        !line.merchandise.availableForSale ||
        (line.merchandise.quantityAvailable !== null &&
          line.quantity > line.merchandise.quantityAvailable),
    );
    if (hasUnavailableLine) {
      return json(
        {
          error:
            "An item in your bag is no longer available. Please update your bag before checkout.",
          cart: cartView,
        },
        409,
      );
    }

    const checkoutUrl = new URL(cart.checkoutUrl);
    if (checkoutUrl.protocol !== "https:") {
      throw new Error("Checkout returned an invalid URL.");
    }

    try {
      const magic = await createMagicCheckout(cart, request.nextUrl.origin);
      if (magic) {
        const response = json({ provider: "razorpay", magic: magic.options, checkoutUrl: checkoutUrl.toString() });
        response.cookies.set(MAGIC_COOKIE, magic.session, {
          httpOnly: true, secure: process.env.NODE_ENV === "production",
          sameSite: "strict", path: "/api/checkout", maxAge: MAGIC_SESSION_SECONDS,
        });
        return response;
      }
    } catch {
      // No payment has started. Shopify remains available if Magic cannot initialize.
      console.warn("Magic Checkout initialization unavailable; using Shopify checkout.");
    }
    return json({ checkoutUrl: checkoutUrl.toString() });
  } catch {
    return json(
      { error: "Secure checkout could not be opened. Please try again." },
      502,
    );
  }
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
}

function getBuyerIp(request: NextRequest) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    undefined
  );
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
