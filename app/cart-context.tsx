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

type CartFeatureStatus = "checking" | "enabled" | "disabled";
type AvailabilityStatus = "checking" | "ready" | "error";

export type VariantAvailability = {
  availableForSale: boolean;
  quantityAvailable: number | null;
};

type CartContextValue = {
  cart: CartView | null;
  cartOpen: boolean;
  error: string | null;
  featureStatus: CartFeatureStatus;
  availabilityStatus: AvailabilityStatus;
  variantAvailability: Record<string, VariantAvailability>;
  busy: string | null;
  openCart: () => void;
  closeCart: () => void;
  reportError: (message: string) => void;
  refreshAvailability: () => Promise<void>;
  addItem: (merchandiseId: string, quantity?: number) => Promise<void>;
  updateLine: (lineId: string, quantity: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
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
}: {
  children: ReactNode;
  products: Product[];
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
  const availabilityRequest = useRef(0);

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
      } catch {
        // The drawer shows the actionable error.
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

  const startCheckout = useCallback(async () => {
    setBusy("checkout");
    setError(null);
    try {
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
        throw new Error("Shopify returned an invalid checkout link.");
      }
      window.location.assign(checkoutUrl.toString());
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Secure checkout is not available yet.",
      );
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
      cartOpen,
      error,
      featureStatus,
      availabilityStatus,
      variantAvailability,
      busy,
      openCart,
      closeCart,
      reportError,
      refreshAvailability,
      addItem,
      updateLine,
      removeLine,
      startCheckout,
    }),
    [
      addItem,
      availabilityStatus,
      busy,
      cart,
      cartOpen,
      closeCart,
      error,
      featureStatus,
      openCart,
      refreshAvailability,
      removeLine,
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
