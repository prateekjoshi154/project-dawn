import assert from "node:assert/strict";
import test from "node:test";
import { createHmac } from "node:crypto";
import { encodeMagicSession, decodeMagicSession, magicCartPayload, signValue, verifyValue, validReceipt, safeOrderStatusUrl, checkoutSettingsHandle } from "../lib/checkout/razorpay-core.ts";
import type { ShopifyCart } from "../lib/shopify/cart.server.ts";

const secret = "unit-test-only-secret-not-a-real-credential";

test("keeps preview, localhost and live checkout preferences isolated", async () => {
  const live = await checkoutSettingsHandle("dawnclothing.in");
  const preview = await checkoutSettingsHandle("codex-razorpay-dawn-clothing.dawnclothing.workers.dev");
  const local = await checkoutSettingsHandle("localhost:3100");
  assert.equal(new Set([live.handle, preview.handle, local.handle]).size, 3);
  assert.deepEqual(await checkoutSettingsHandle("DAWNCLOTHING.IN"), live);
  await assert.rejects(checkoutSettingsHandle("dawnclothing.in/evil"));
});

test("binds checkout sessions to signed order/cart data and rejects tampering and expiry", async () => {
  const session = { orderId: "order_example", cartId: "gid://shopify/Cart/token?key=private", exp: Date.now() + 60_000 };
  const cookie = await encodeMagicSession(session, secret);
  assert.deepEqual(await decodeMagicSession(cookie, secret), session);
  assert.equal(await decodeMagicSession(`${cookie.slice(0, -1)}z`, secret), null);
  assert.equal(await decodeMagicSession(cookie, "wrong-secret"), null);
  assert.equal(await decodeMagicSession(await encodeMagicSession({ ...session, exp: 1 }, secret), secret), null);
  assert.equal(await decodeMagicSession("invalid", secret), null);
});

test("verifies Razorpay signatures against the server order and payment ID", async () => {
  const signature = await signValue("order_example|pay_example", secret);
  assert.equal(signature, createHmac("sha256", secret).update("order_example|pay_example").digest("hex"));
  assert.equal(await verifyValue("order_example|pay_example", signature, secret), true);
  assert.equal(await verifyValue("order_other|pay_example", signature, secret), false);
  assert.equal(await verifyValue("order_example|pay_other", signature, secret), false);
  assert.equal(await verifyValue("order_example|pay_example", "bad", secret), false);
  assert.equal(validReceipt({ razorpay_order_id: "order_example", razorpay_payment_id: "pay_example", razorpay_signature: signature }), true);
  assert.equal(validReceipt({ razorpay_order_id: "order_example" }), false);
});

test("maps authoritative Shopify variant/product IDs and retains the private cart token", () => {
  const cart = {
    id: "gid://shopify/Cart/token?key=private", totalQuantity: 2,
    cost: { totalAmount: { amount: "100", currencyCode: "INR" } },
    lines: { nodes: [{ quantity: 2, merchandise: { id: "gid://shopify/ProductVariant/123", product: { id: "gid://shopify/Product/456" } } }] },
  } as ShopifyCart;
  const payload = magicCartPayload(cart);
  assert.equal(payload.cart.token, "token?key=private");
  assert.deepEqual(payload.cart.items[0], { id: 123, variant_id: 123, product_id: 456, quantity: 2, properties: {} });
  assert.throws(() => magicCartPayload({ ...cart, totalQuantity: 3 }));
  assert.throws(() => magicCartPayload({ ...cart, cost: { ...cart.cost, totalAmount: { amount: "100", currencyCode: "USD" } } }));
  assert.throws(() => magicCartPayload({ ...cart, lines: { nodes: [{ ...cart.lines.nodes[0], merchandise: { ...cart.lines.nodes[0].merchandise, id: "gid://shopify/ProductVariant/9007199254740993" } }] } }));
});

test("allows only Shopify/site HTTPS order confirmation links", () => {
  const hosts = ["dawn.myshopify.com", "shop.dawnclothing.in"];
  assert.equal(safeOrderStatusUrl("https://dawn.myshopify.com/orders/123?key=secret", hosts), "https://dawn.myshopify.com/orders/123?key=secret");
  for (const url of ["https://evil.example/orders/123", "http://dawn.myshopify.com/orders/123", "https://user@dawn.myshopify.com/orders/123", "https://dawn.myshopify.com/cart", "https://dawn.myshopify.com:8443/orders/123"]) {
    assert.throws(() => safeOrderStatusUrl(url, hosts));
  }
});
