"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartView } from "../lib/cart";

type CartFeatureStatus = "checking" | "enabled" | "disabled";

type CartContextValue = {
  cart: CartView | null;
  cartOpen: boolean;
  error: string | null;
  featureStatus: CartFeatureStatus;
  busy: string | null;
  openCart: () => void;
  closeCart: () => void;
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartView | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featureStatus, setFeatureStatus] =
    useState<CartFeatureStatus>("checking");
  const [busy, setBusy] = useState<string | null>(null);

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
        setCart(payload.cart ?? null);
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
  }, []);

  async function mutateCart(
    method: "POST" | "PATCH" | "DELETE",
    body: Record<string, string | number>,
    busyKey: string,
  ) {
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
      if (!response.ok) {
        if (payload && typeof payload === "object" && "cart" in payload) {
          setCart(payload.cart ?? null);
        }
        throw new Error(responseError(payload, "The bag could not be updated."));
      }
      setCart(payload.cart ?? null);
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
  }

  async function addItem(merchandiseId: string, quantity = 1) {
    setCartOpen(true);
    try {
      await mutateCart("POST", { merchandiseId, quantity }, "add");
    } catch {
      // The drawer shows the actionable error.
    }
  }

  async function updateLine(lineId: string, quantity: number) {
    try {
      await mutateCart("PATCH", { lineId, quantity }, lineId);
    } catch {
      // The drawer shows the actionable error.
    }
  }

  async function removeLine(lineId: string) {
    try {
      await mutateCart("DELETE", { lineId }, lineId);
    } catch {
      // The drawer shows the actionable error.
    }
  }

  async function startCheckout() {
    setBusy("checkout");
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        credentials: "same-origin",
      });
      const payload = await readJson(response);
      if (!response.ok) {
        if (payload && typeof payload === "object" && "cart" in payload) {
          setCart(payload.cart ?? null);
        }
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
  }

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      cartOpen,
      error,
      featureStatus,
      busy,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      addItem,
      updateLine,
      removeLine,
      startCheckout,
    }),
    [cart, cartOpen, error, featureStatus, busy],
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
