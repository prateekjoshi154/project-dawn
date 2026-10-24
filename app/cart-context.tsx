"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartView } from "../lib/cart";
import type { Product } from "../lib/catalog";
import type { PublicOffer } from "../lib/offers";
import { PENDING_MAGIC_RECEIPT_KEY, type MagicReceipt } from "../lib/checkout/razorpay-core";

type CartFeatureStatus = "checking" | "enabled" | "disabled";
type AvailabilityStatus = "checking" | "ready" | "error";

export type VariantAvailability = {
  availableForSale: boolean;
  quantityAvailable: number | null;
};

type CartContextValue = {
  cart: CartView | null;
  offers: PublicOffer[];
  cartOpen: boolean;
  error: string | null;
  featureStatus: CartFeatureStatus;
  availabilityStatus: AvailabilityStatus;
  variantAvailability: Record<string, VariantAvailability>;
  busy: string | null;
  checkoutConfirmationPending: boolean;
  discountNotice: { kind: "success" | "error"; text: string } | null;
  openCart: () => void;
  closeCart: () => void;
  reportError: (message: string) => void;
  refreshAvailability: () => Promise<void>;
  addItem: (merchandiseId: string, quantity?: number) => Promise<boolean>;
  updateLine: (lineId: string, quantity: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  applyDiscountCode: (code: string) => Promise<boolean>;
  removeDiscountCode: (code: string) => Promise<void>;
  startCheckout: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

async function readJson(response: Response) {
  return response.json().catch(() => ({}));
}

function responseError(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return fallback;
}

function normalizedDiscountName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleUpperCase("en-IN");
}

function availabilityFromProducts(products: Product[]) {
  const availability: Record<string, VariantAvailability> = {};

  for (const product of products) {
    for (const variant of product.shopify?.variants ?? []) {
      availability[variant.id] = {
        availableForSale: variant.availableForSale,
        quantityAvailable: variant.quantityAvailable,
      };
    }
  }

  return availability;
}

function availabilityFromPayload(payload: unknown) {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("variants" in payload) ||
    !Array.isArray(payload.variants)
  ) {
    throw new Error("Invalid availability response.");
  }

  const availability: Record<string, VariantAvailability> = {};
  for (const variant of payload.variants) {
    if (
      !variant ||
      typeof variant !== "object" ||
      !("id" in variant) ||
      typeof variant.id !== "string" ||
      !("availableForSale" in variant) ||
      typeof variant.availableForSale !== "boolean" ||
      !("quantityAvailable" in variant) ||
      (variant.quantityAvailable !== null &&
        typeof variant.quantityAvailable !== "number")
    ) {
      continue;
    }

    availability[variant.id] = {
      availableForSale: variant.availableForSale,
      quantityAvailable: variant.quantityAvailable,
    };
  }

  if (Object.keys(availability).length === 0) {
    throw new Error("Availability response contained no variants.");
  }

  return availability;
}

export function CartProvider({
  children,
  products,
  offers,
}: {
  children: ReactNode;
  products: Product[];
  offers: PublicOffer[];
}) {
  const [cart, setCart] = useState<CartView | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featureStatus, setFeatureStatus] =
    useState<CartFeatureStatus>("checking");
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("checking");
  const [variantAvailability, setVariantAvailability] = useState<
    Record<string, VariantAvailability>
  >(() => availabilityFromProducts(products));
  const [busy, setBusy] = useState<string | null>(null);
  const [discountNotice, setDiscountNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const availabilityRequest = useRef(0);
  const checkoutRunning = useRef(false);
  const pendingPayment = useRef<MagicReceipt | null>(null);
  const [checkoutConfirmationPending, setCheckoutConfirmationPending] = useState(false);

  const syncAvailabilityFromCart = useCallback((nextCart: CartView | null) => {
    if (!nextCart) return;

    setVariantAvailability((current) => {
      const next = { ...current };
      for (const line of nextCart.lines) {
        next[line.merchandiseId] = {
          availableForSale: line.availableForSale,
          quantityAvailable: line.quantityAvailable,
        };
      }
      return next;
    });
  }, []);

  const refreshAvailability = useCallback(async () => {
    const request = ++availabilityRequest.current;
    setAvailabilityStatus("checking");

    try {
      const response = await fetch("/api/catalog/availability", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(
          responseError(payload, "Live availability could not be checked."),
        );
      }
      const availability = availabilityFromPayload(payload);
      if (request !== availabilityRequest.current) return;
      setVariantAvailability(availability);
      setAvailabilityStatus("ready");
    } catch {
      if (request === availabilityRequest.current) {
        setAvailabilityStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    const initialRefreshFrame = window.requestAnimationFrame(() =>
      void refreshAvailability(),
    );

    const refreshOnPageShow = () => void refreshAvailability();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshAvailability();
      }
    };

    window.addEventListener("pageshow", refreshOnPageShow);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.cancelAnimationFrame(initialRefreshFrame);
      window.removeEventListener("pageshow", refreshOnPageShow);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [refreshAvailability]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 6000);
    return () => window.clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    if (!discountNotice) return;
    const timer = window.setTimeout(() => setDiscountNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [discountNotice]);

  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      try {
        const response = await fetch("/api/cart", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (cancelled) return;
        if (response.status === 503) {
          setFeatureStatus("disabled");
          return;
        }
        const payload = await readJson(response);
        if (!response.ok) {
          setFeatureStatus("enabled");
          setError(responseError(payload, "The bag could not be loaded."));
          return;
        }
        const nextCart = payload.cart ?? null;
        setCart(nextCart);
        syncAvailabilityFromCart(nextCart);
        setFeatureStatus("enabled");
      } catch {
        if (!cancelled) {
          setFeatureStatus("enabled");
          setError("The bag could not be loaded. Please try again.");
        }
      }
    }

    void loadCart();
    return () => {
      cancelled = true;
    };
  }, [syncAvailabilityFromCart]);

  const mutateCart = useCallback(
    async (
      method: "POST" | "PATCH" | "DELETE",
      body: Record<string, string | number>,
      busyKey: string,
    ) => {
      setBusy(busyKey);
      setError(null);
      try {
        const response = await fetch("/api/cart", {
          method,
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const payload = await readJson(response);
        if (payload && typeof payload === "object" && "cart" in payload) {
          const nextCart = payload.cart ?? null;
          setCart(nextCart);
          syncAvailabilityFromCart(nextCart);
        }
        if (!response.ok) {
          if (response.status === 409) void refreshAvailability();
          throw new Error(
            responseError(payload, "The bag could not be updated."),
          );
        }
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "The bag could not be updated.",
        );
        throw caught;
      } finally {
        setBusy(null);
      }
    },
    [refreshAvailability, syncAvailabilityFromCart],
  );

  const addItem = useCallback(
    async (merchandiseId: string, quantity = 1) => {
      setCartOpen(true);
      try {
        await mutateCart("POST", { merchandiseId, quantity }, "add");
        return true;
      } catch {
        // The drawer shows the actionable error.
        return false;
      }
    },
    [mutateCart],
  );

  const updateLine = useCallback(
    async (lineId: string, quantity: number) => {
      try {
        await mutateCart("PATCH", { lineId, quantity }, lineId);
      } catch {
        // The drawer shows the actionable error.
      }
    },
    [mutateCart],
  );

  const removeLine = useCallback(
    async (lineId: string) => {
      try {
        await mutateCart("DELETE", { lineId }, lineId);
      } catch {
        // The drawer shows the actionable error.
      }
    },
    [mutateCart],
  );

  const updateDiscount = useCallback(
    async (method: "POST" | "DELETE", code: string) => {
      const normalizedCode = code.trim().toLocaleUpperCase("en-IN");
      setBusy(`discount:${normalizedCode}`);
      setDiscountNotice(null);
      try {
        const response = await fetch("/api/cart/discount", {
          method,
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: normalizedCode }),
        });
        const payload = await readJson(response);
        if (payload && typeof payload === "object" && "cart" in payload) {
          const nextCart = payload.cart ?? null;
          setCart(nextCart);
          syncAvailabilityFromCart(nextCart);
        }
        if (!response.ok) {
          throw new Error(
            responseError(payload, "Discount could not be updated."),
          );
        }
        setDiscountNotice({
          kind: "success",
          text:
            payload && typeof payload === "object" && "message" in payload &&
            typeof payload.message === "string"
              ? payload.message
              : method === "POST"
                ? "Discount applied successfully."
                : "Discount removed.",
        });
        return true;
      } catch (caught) {
        setDiscountNotice({
          kind: "error",
          text:
            caught instanceof Error
              ? caught.message
              : "Discount could not be updated.",
        });
        return false;
      } finally {
        setBusy(null);
      }
    },
    [syncAvailabilityFromCart],
  );

  const applyDiscountCode = useCallback(
    async (code: string) => {
      const normalizedCode = normalizedDiscountName(code);
      const automaticDiscount = cart?.discounts.find(
        (discount) =>
          discount.type === "automatic" &&
          normalizedDiscountName(discount.title) === normalizedCode,
      );

      if (automaticDiscount) {
        setDiscountNotice({
          kind: "success",
          text: "This offer is already applied automatically.",
        });
        return true;
      }

      return updateDiscount("POST", code);
    },
    [cart, updateDiscount],
  );

  const removeDiscountCode = useCallback(
    async (code: string) => {
      await updateDiscount("DELETE", code);
    },
    [updateDiscount],
  );

  const startCheckout = useCallback(async () => {
    if (checkoutRunning.current) return;
    checkoutRunning.current = true;
    setBusy("checkout");
    setError(null);
    try {
      // A previous paid attempt must finish confirmation before any new checkout.
      let storedReceipt = false;
      try { storedReceipt = Boolean(sessionStorage.getItem(PENDING_MAGIC_RECEIPT_KEY)); } catch { /* Storage can be blocked. */ }
      if (pendingPayment.current || storedReceipt) {
        const magicClient = await import("../lib/checkout/razorpay.client");
        const pending = pendingPayment.current ?? magicClient.pendingMagicReceipt();
        if (!pending) throw new Error("Payment confirmation could not be restored. Please contact support before paying again.");
        setCheckoutConfirmationPending(true);
        await magicClient.confirmMagicCheckout(pending);
        return;
      }
      const response = await fetch("/api/checkout", {
        method: "POST",
        credentials: "same-origin",
      });
      const payload = await readJson(response);
      if (payload && typeof payload === "object" && "cart" in payload) {
        const nextCart = payload.cart ?? null;
        setCart(nextCart);
        syncAvailabilityFromCart(nextCart);
      }
      if (!response.ok) {
        if (response.status === 409) void refreshAvailability();
        throw new Error(
          responseError(payload, "Secure checkout is not available yet."),
        );
      }
      const checkoutUrl = new URL(payload.checkoutUrl);
      if (checkoutUrl.protocol !== "https:") {
        throw new Error("Checkout returned an invalid link.");
      }
      if (payload.provider === "razorpay" && payload.magic) {
        const magicClient = await import("../lib/checkout/razorpay.client");
        // Release the BAG drawer focus trap while the provider modal owns focus.
        setCartOpen(false);
        try {
          await magicClient.openMagicCheckout(payload.magic, checkoutUrl.toString(), (receipt) => {
            pendingPayment.current = receipt;
            setCheckoutConfirmationPending(true);
          });
        } finally {
          setCartOpen(true);
        }
        return;
      }
      window.location.assign(checkoutUrl.toString());
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Secure checkout is not available yet.",
      );
    } finally {
      checkoutRunning.current = false;
      setBusy(null);
    }
  }, [refreshAvailability, syncAvailabilityFromCart]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const reportError = useCallback((message: string) => {
    setCartOpen(true);
    setError(message);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      offers,
      cartOpen,
      error,
      featureStatus,
      availabilityStatus,
      variantAvailability,
      busy,
      checkoutConfirmationPending,
      discountNotice,
      openCart,
      closeCart,
      reportError,
      refreshAvailability,
      addItem,
      updateLine,
      removeLine,
      applyDiscountCode,
      removeDiscountCode,
      startCheckout,
    }),
    [
      addItem,
      applyDiscountCode,
      availabilityStatus,
      busy,
      checkoutConfirmationPending,
      cart,
      cartOpen,
      closeCart,
      discountNotice,
      error,
      featureStatus,
      openCart,
      offers,
      refreshAvailability,
      removeLine,
      removeDiscountCode,
      reportError,
      startCheckout,
      updateLine,
      variantAvailability,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }
  return context;
}
