import type { ShopifyCart } from "../shopify/cart.server.ts";

export type MagicSession = {
  orderId: string; cartId: string; exp: number;
  checkoutHost?: string; orderStatusUrl?: string;
};
export type MagicReceipt = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export const PENDING_MAGIC_RECEIPT_KEY = "dawn_magic_pending_confirmation";

const encoder = new TextEncoder();

export async function checkoutSettingsHandle(host: string) {
  const environment = new URL(`https://${host}`).host.toLowerCase();
  if (environment !== host.toLowerCase() || !/^[a-z0-9.:[\]-]+$/i.test(environment)) throw new Error("Invalid checkout environment.");
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(environment));
  const hash = Array.from(new Uint8Array(digest).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { environment, handle: `checkout-${hash}` };
}

function numericId(gid: string, kind: string) {
  const match = new RegExp(`^gid://shopify/${kind}/([0-9]+)$`).exec(gid);
  const id = Number(match?.[1]);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid Shopify identifier.");
  return id;
}

export function magicCartPayload(cart: ShopifyCart) {
  if (!cart.id.startsWith("gid://shopify/Cart/")) throw new Error("Invalid cart.");
  if (cart.cost.totalAmount.currencyCode !== "INR") throw new Error("Unsupported currency.");
  if (cart.totalQuantity !== cart.lines.nodes.reduce((sum, line) => sum + line.quantity, 0)) {
    throw new Error("Incomplete Shopify cart.");
  }
  return {
    cart: {
      // Keep the cart's ?key= suffix: Razorpay needs the complete Storefront token.
      token: cart.id.slice("gid://shopify/Cart/".length),
      note: cart.note ?? null,
      attributes: Object.fromEntries((cart.attributes ?? []).map(({ key, value }) => [key, value])),
      item_count: cart.totalQuantity,
      items: cart.lines.nodes.map((line) => ({
        id: numericId(line.merchandise.id, "ProductVariant"),
        variant_id: numericId(line.merchandise.id, "ProductVariant"),
        product_id: numericId(line.merchandise.product.id, "Product"),
        quantity: line.quantity,
        properties: Object.fromEntries((line.attributes ?? []).map(({ key, value }) => [key, value])),
      })),
    },
  };
}

async function hmacKey(secret: string, usage: KeyUsage[]) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, usage);
}

export async function signValue(value: string, secret: string) {
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret, ["sign"]), encoder.encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function verifyValue(value: string, signature: string, secret: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const bytes = Uint8Array.from(signature.match(/../g)!, (byte) => parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", await hmacKey(secret, ["verify"]), bytes, encoder.encode(value));
}

export async function encodeMagicSession(session: MagicSession, secret: string) {
  const body = btoa(JSON.stringify(session)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${body}.${await signValue(`dawn-magic-session:${body}`, secret)}`;
}

export async function decodeMagicSession(value: string | undefined, secret: string): Promise<MagicSession | null> {
  if (!value || value.length > 4096) return null;
  const [body, signature, extra] = value.split(".");
  if (!body || !signature || extra || !await verifyValue(`dawn-magic-session:${body}`, signature, secret)) return null;
  try {
    const session = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof session.orderId !== "string" || !/^order_[a-zA-Z0-9]+$/.test(session.orderId) ||
        typeof session.cartId !== "string" || !session.cartId.startsWith("gid://shopify/Cart/") ||
        !Number.isFinite(session.exp) || session.exp <= Date.now()) return null;
    return session;
  } catch { return null; }
}

export function validReceipt(value: unknown): value is MagicReceipt {
  if (!value || typeof value !== "object") return false;
  const receipt = value as Partial<MagicReceipt>;
  return typeof receipt.razorpay_order_id === "string" && /^order_[a-zA-Z0-9]+$/.test(receipt.razorpay_order_id) &&
    typeof receipt.razorpay_payment_id === "string" && /^pay_[a-zA-Z0-9]+$/.test(receipt.razorpay_payment_id) &&
    typeof receipt.razorpay_signature === "string" && /^[a-f0-9]{64}$/i.test(receipt.razorpay_signature);
}

export function safeOrderStatusUrl(value: unknown, hosts: string[]) {
  if (typeof value !== "string") throw new Error("Missing order confirmation.");
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !hosts.includes(url.hostname) || !/^\/[^?#]*orders\//.test(url.pathname)) {
    throw new Error("Invalid order confirmation.");
  }
  return url.toString();
}
