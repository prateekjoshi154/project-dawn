import "server-only";

import type { NextResponse } from "next/server";

export const CART_COOKIE_NAME = "dawn_shopify_cart";

const CART_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export function setCartCookie(response: NextResponse, cartId: string) {
  response.cookies.set({
    name: CART_COOKIE_NAME,
    value: cartId,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_COOKIE_MAX_AGE_SECONDS,
  });
}

export function clearCartCookie(response: NextResponse) {
  response.cookies.set({
    name: CART_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
