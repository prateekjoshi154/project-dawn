import { NextRequest, NextResponse } from "next/server";
import { CART_COOKIE_NAME, clearCartCookie } from "../../../../../lib/cart-cookie.server";
import { decodeMagicSession, encodeMagicSession, validReceipt, verifyValue, safeOrderStatusUrl } from "../../../../../lib/checkout/razorpay-core";
import { getMagicConfiguration, MAGIC_COOKIE, MAGIC_SESSION_SECONDS, magicRequest } from "../../../../../lib/checkout/razorpay.server";

export const runtime = "nodejs";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readReceipt(request: NextRequest): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2048) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; } finally { reader.releaseLock(); }
}

export async function POST(request: NextRequest) {
  // Completion remains available for payments already started even if the
  // commerce feature flags are switched off while the modal is open.
  if (request.headers.get("origin") !== request.nextUrl.origin) return json({ error: "Invalid checkout request." }, 403);
  if (Number(request.headers.get("content-length") || 0) > 2048) return json({ error: "Invalid payment response." }, 400);
  try {
    const configuration = getMagicConfiguration(false);
    if (!configuration) return json({ error: "Checkout completion is unavailable. Please contact support." }, 503);
    const session = await decodeMagicSession(request.cookies.get(MAGIC_COOKIE)?.value, configuration.secret);
    const receipt = await readReceipt(request);
    if (!session || !validReceipt(receipt) || session.orderId !== receipt.razorpay_order_id ||
        !await verifyValue(`${session.orderId}|${receipt.razorpay_payment_id}`, receipt.razorpay_signature, configuration.secret)) {
      return json({ error: "Payment verification failed. Please contact support before paying again." }, 403);
    }

    const hosts = [session.checkoutHost, process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN, process.env.NEXT_PUBLIC_SITE_URL]
      .filter((host): host is string => Boolean(host))
      .map((host) => new URL(host.startsWith("https://") ? host : `https://${host}`).hostname);
    if (session.orderStatusUrl) {
      return json({ orderStatusUrl: safeOrderStatusUrl(session.orderStatusUrl, hosts) });
    }

    // Never trust the browser callback alone as proof that money was captured.
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${receipt.razorpay_payment_id}`, {
      headers: { Authorization: `Basic ${btoa(`${configuration.keyId}:${configuration.secret}`)}` },
      cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
    if (!paymentResponse.ok) throw new Error("Payment lookup failed.");
    const payment = await paymentResponse.json();
    if (payment.id !== receipt.razorpay_payment_id || payment.order_id !== session.orderId || payment.status !== "captured" || payment.currency !== "INR") {
      return json({ error: "Your payment is still being confirmed. Please retry confirmation; do not pay again." }, 409);
    }

    const order = await magicRequest("1cc/shopify/complete", configuration.keyId, {
      razorpay_payment_id: receipt.razorpay_payment_id, razorpay_order_id: session.orderId,
    });
    if (!order.id) throw new Error("Shopify order was not confirmed.");
    const orderStatusUrl = safeOrderStatusUrl(order.order_status_url, hosts);
    const response = json({ orderStatusUrl });
    if (session.cartId === request.cookies.get(CART_COOKIE_NAME)?.value) clearCartCookie(response);
    // Retain signed confirmation for safe replay if the browser loses the
    // response; do not create another Shopify order on a normal retry.
    response.cookies.set(MAGIC_COOKIE, await encodeMagicSession({ ...session, orderStatusUrl }, configuration.secret), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/checkout", maxAge: MAGIC_SESSION_SECONDS,
    });
    return response;
  } catch {
    // Do not fall back to a second payment after the callback reported success.
    return json({ error: "We could not confirm your Shopify order yet. Please retry confirmation; do not pay again. Contact dawncares@dawnclothing.in if this continues." }, 502);
  }
}
