"use client";

import { PENDING_MAGIC_RECEIPT_KEY, type MagicReceipt } from "./razorpay-core";

type MagicOptions = {
  key: string; name: string; order_id: string;
  show_coupons: boolean; prefill: { coupon_code?: string };
};
type CheckoutInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: () => void) => void;
};
type RazorpayConstructor = new (options: MagicOptions & {
  handler: (receipt: MagicReceipt) => void;
  modal: { ondismiss: () => void };
}) => CheckoutInstance;

declare global { interface Window { Razorpay?: RazorpayConstructor } }

let scriptPromise: Promise<void> | undefined;

async function loadScript() {
  if (window.Razorpay) return;
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/magic-checkout.js";
      script.async = true;
      const timeout = window.setTimeout(() => fail(), 15_000);
      function fail() {
        window.clearTimeout(timeout);
        script.remove();
        reject(new Error("Checkout could not load."));
      }
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.Razorpay) resolve(); else fail();
      };
      script.onerror = fail;
      document.body.appendChild(script);
    }).catch((error: unknown) => { scriptPromise = undefined; throw error; });
  }
  return scriptPromise;
}

export function pendingMagicReceipt(): MagicReceipt | null {
  try {
    const value = sessionStorage.getItem(PENDING_MAGIC_RECEIPT_KEY);
    return value ? JSON.parse(value) : null;
  } catch { return null; }
}

export async function confirmMagicCheckout(receipt: MagicReceipt) {
  const response = await fetch("/api/checkout/razorpay/complete", {
    method: "POST", credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(receipt),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Please retry order confirmation; do not pay again.");
  const url = new URL(payload.orderStatusUrl);
  if (url.protocol !== "https:") throw new Error("Order confirmation link is unavailable. Please contact support.");
  try { sessionStorage.removeItem(PENDING_MAGIC_RECEIPT_KEY); } catch { /* Storage can be blocked. */ }
  window.location.assign(url.toString());
}

export async function openMagicCheckout(options: MagicOptions, fallbackUrl: string,
  onPayment: (receipt: MagicReceipt) => void) {
  // A load failure happens before payment and may safely use native checkout.
  try { await loadScript(); } catch { window.location.assign(fallbackUrl); return; }
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Checkout could not load.");
  await new Promise<void>((resolve, reject) => {
    let receivedPayment = false;
    const instance = new Razorpay({
      ...options,
      handler: (receipt) => {
        if (receivedPayment) return;
        receivedPayment = true;
        onPayment(receipt);
        try { sessionStorage.setItem(PENDING_MAGIC_RECEIPT_KEY, JSON.stringify(receipt)); } catch { /* Keep the in-memory receipt. */ }
        void confirmMagicCheckout(receipt).then(resolve, reject);
      },
      modal: { ondismiss: () => { if (!receivedPayment) resolve(); } },
    });
    // Razorpay allows retry inside its modal after a failed payment. Keep the
    // cart locked until the shopper dismisses the modal or payment succeeds.
    instance.open();
  });
}
