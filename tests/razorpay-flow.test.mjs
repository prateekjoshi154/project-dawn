import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

// Run the actual server adapter with isolated dependencies. No Shopify or
// Razorpay network request is made by these tests.
const coreUrl = new URL("../lib/checkout/razorpay-core.ts", import.meta.url).href;
const preferenceStub = `data:text/javascript,${encodeURIComponent("export async function getCheckoutPreference() { globalThis.__magicPreferenceReads++; return globalThis.__magicPreference; }")}`;
const source = await readFile(new URL("../lib/checkout/razorpay.server.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  .replace('import "server-only";', "")
  .replace('"./razorpay-core"', JSON.stringify(coreUrl))
  .replace('"./settings.server"', JSON.stringify(preferenceStub));
const { createMagicCheckout } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("native/default checkout makes no provider calls; Magic uses authoritative cart and signed session", async () => {
  const originalFetch = globalThis.fetch;
  const originalEnv = Object.fromEntries(["RAZORPAY_MAGIC_ENABLED", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"].map((key) => [key, process.env[key]]));
  const calls = [];
  globalThis.__magicPreferenceReads = 0;
  globalThis.__magicPreference = { provider: "native", readable: true };
  globalThis.fetch = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    return Response.json(calls.length === 1 ? { shopify_checkout_id: "gid://shopify/Cart/test?key=private" } : { order_id: "order_test" });
  };
  const cart = {
    id: "gid://shopify/Cart/test?key=private", checkoutUrl: "https://shop.dawnclothing.in/checkouts/test",
    totalQuantity: 1, discountCodes: [{ code: "SUPER15", applicable: true }],
    cost: { totalAmount: { amount: "849", currencyCode: "INR" } },
    lines: { nodes: [{ quantity: 1, merchandise: { id: "gid://shopify/ProductVariant/123", product: { id: "gid://shopify/Product/456" } } }] },
  };
  try {
    process.env.RAZORPAY_MAGIC_ENABLED = "false";
    assert.equal(await createMagicCheckout(cart, "https://preview.example"), null);
    assert.equal(calls.length, 0);
    assert.equal(globalThis.__magicPreferenceReads, 0);
    process.env.RAZORPAY_MAGIC_ENABLED = "true";
    process.env.RAZORPAY_KEY_ID = "rzp_test_example";
    process.env.RAZORPAY_KEY_SECRET = "unit-test-only-secret";
    assert.equal(await createMagicCheckout(cart, "https://preview.example"), null);
    assert.equal(calls.length, 0);
    assert.equal(globalThis.__magicPreferenceReads, 1);
    globalThis.__magicPreference = { provider: "razorpay", readable: true };
    assert.equal(await createMagicCheckout({ ...cart, discountCodes: [...cart.discountCodes, { code: "OTHER", applicable: true }] }, "https://preview.example"), null);
    assert.equal(calls.length, 0);
    const result = await createMagicCheckout(cart, "https://preview.example");
    assert.equal(calls.length, 2);
    assert.match(calls[0].url, /\/magic\/checkout\/shopify\?key_id=rzp_test_example$/);
    assert.equal(calls[0].body.cart.token, "test?key=private");
    assert.equal(calls[0].body.cart.items[0].variant_id, 123);
    assert.equal(calls[1].body.shopify_checkout_id, "gid://shopify/Cart/test?key=private");
    assert.equal(result.options.prefill.coupon_code, "SUPER15");
    assert.equal(result.options.order_id, "order_test");
    assert.equal(JSON.stringify(result.options).includes("unit-test-only-secret"), false);
    const { decodeMagicSession } = await import(coreUrl);
    const session = await decodeMagicSession(result.session, process.env.RAZORPAY_KEY_SECRET);
    assert.equal(session.cartId, cart.id);
    assert.equal(session.checkoutHost, "shop.dawnclothing.in");

    globalThis.fetch = async () => Response.json({ error: "Authorization Failed" }, { status: 401 });
    await assert.rejects(createMagicCheckout(cart, "https://preview.example"), /request failed/);
  } finally {
    globalThis.fetch = originalFetch;
    delete globalThis.__magicPreference;
    delete globalThis.__magicPreferenceReads;
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test("completion rejects forged/pending payments and safely replays confirmed orders", async () => {
  const { NextRequest } = await import("next/server.js");
  const { encodeMagicSession, signValue } = await import(coreUrl);
  const nextUrl = new URL("../node_modules/next/server.js", import.meta.url).href;
  const cookieStub = `data:text/javascript,${encodeURIComponent('export const CART_COOKIE_NAME = "dawn_shopify_cart"; export function clearCartCookie(response) { response.cookies.set("dawn_shopify_cart", "", {maxAge: 0, path: "/"}); }')}`;
  const serverStub = `data:text/javascript,${encodeURIComponent('export const MAGIC_COOKIE="dawn_magic_checkout"; export const MAGIC_SESSION_SECONDS=3600; export function getMagicConfiguration(){return {keyId:"rzp_test_example",secret:"completion-test-secret"};} export async function magicRequest(){globalThis.__magicCompleteCalls++; if(globalThis.__magicCompleteFailure) throw new Error("test failure"); return {id:123,order_status_url:"https://shop.dawnclothing.in/orders/123"};}')}`;
  const routeSource = await readFile(new URL("../app/api/checkout/razorpay/complete/route.ts", import.meta.url), "utf8");
  const routeCompiled = ts.transpileModule(routeSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
    .replace('"next/server"', JSON.stringify(nextUrl))
    .replace('"../../../../../lib/cart-cookie.server"', JSON.stringify(cookieStub))
    .replace('"../../../../../lib/checkout/razorpay-core"', JSON.stringify(coreUrl))
    .replace('"../../../../../lib/checkout/razorpay.server"', JSON.stringify(serverStub));
  const { POST } = await import(`data:text/javascript;base64,${Buffer.from(routeCompiled).toString("base64")}`);
  const secret = "completion-test-secret";
  const cartId = "gid://shopify/Cart/test?key=private";
  const session = await encodeMagicSession({ orderId: "order_example", cartId, checkoutHost: "shop.dawnclothing.in", exp: Date.now() + 60_000 }, secret);
  const receipt = { razorpay_order_id: "order_example", razorpay_payment_id: "pay_example", razorpay_signature: await signValue("order_example|pay_example", secret) };
  const request = (body = receipt, cookie = session, origin = "https://preview.example") => new NextRequest("https://preview.example/api/checkout/razorpay/complete", {
    method: "POST", headers: { origin, "Content-Type": "application/json", cookie: `dawn_magic_checkout=${cookie}; dawn_shopify_cart=${cartId}` }, body: JSON.stringify(body),
  });
  const originalFetch = globalThis.fetch;
  let lookups = 0;
  let status = "authorized";
  globalThis.__magicCompleteCalls = 0;
  globalThis.__magicCompleteFailure = false;
  globalThis.fetch = async () => { lookups++; return Response.json({ id: "pay_example", order_id: "order_example", status, currency: "INR" }); };
  try {
    assert.equal((await POST(request(receipt, session, "https://evil.example"))).status, 403);
    assert.equal((await POST(request(receipt, "tampered"))).status, 403);
    assert.equal((await POST(request({ ...receipt, razorpay_payment_id: "pay_forged" }))).status, 403);
    assert.equal(lookups, 0);
    assert.equal((await POST(request())).status, 409);
    assert.equal(globalThis.__magicCompleteCalls, 0);

    status = "captured";
    globalThis.__magicCompleteFailure = true;
    const failed = await POST(request());
    assert.equal(failed.status, 502);
    assert.equal((await failed.json()).checkoutUrl, undefined);
    globalThis.__magicCompleteFailure = false;
    const success = await POST(request());
    assert.equal(success.status, 200);
    assert.equal((await success.json()).orderStatusUrl, "https://shop.dawnclothing.in/orders/123");
    assert.equal(success.cookies.get("dawn_shopify_cart").value, "");
    const callsBeforeReplay = globalThis.__magicCompleteCalls;
    const lookupsBeforeReplay = lookups;
    const replay = await POST(request(receipt, success.cookies.get("dawn_magic_checkout").value));
    assert.equal(replay.status, 200);
    assert.equal(globalThis.__magicCompleteCalls, callsBeforeReplay);
    assert.equal(lookups, lookupsBeforeReplay);
  } finally {
    globalThis.fetch = originalFetch;
    delete globalThis.__magicCompleteCalls;
    delete globalThis.__magicCompleteFailure;
  }
});
