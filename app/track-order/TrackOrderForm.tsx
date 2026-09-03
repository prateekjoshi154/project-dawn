"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type TrackedShipmentUpdate = {
  at: string | null;
  status: string;
  message: string;
  city: string | null;
};

type TrackedShipment = {
  status: string;
  courier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  updatedAt: string | null;
  items: Array<{ title: string; quantity: number }>;
  updates: TrackedShipmentUpdate[];
};

type TrackedOrder = {
  orderName: string;
  orderedAt: string | null;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  shipments: TrackedShipment[];
};

type FormStatus = "idle" | "loading" | "ready" | "error";

function formatDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function withHash(orderName: string) {
  const trimmed = orderName.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

function formatOrderInput(value: string) {
  const digits = value.replace(/[^\dA-Za-z-]/g, "").replace(/^#+/, "");
  if (!digits) return "#";
  return `#${digits}`;
}

function headlineForOrder(order: TrackedOrder) {
  const shipped = order.shipments.some((shipment) => shipment.trackingNumber);
  const status = (order.fulfillmentStatus || "").toLocaleLowerCase("en-IN");
  if (shipped || status.includes("fulfilled")) return "On the way";
  if (status.includes("partial")) return "Partly shipped";
  if ((order.financialStatus || "").toLocaleLowerCase("en-IN").includes("paid")) {
    return "Preparing your order";
  }
  return "Order received";
}

function stepState(
  order: TrackedOrder,
  step: "ordered" | "paid" | "packed" | "shipped",
): "done" | "current" | "todo" {
  const paid = (order.financialStatus || "").toLocaleLowerCase("en-IN").includes("paid");
  const shipped = order.shipments.some((shipment) => Boolean(shipment.trackingNumber));
  const fulfilled = (order.fulfillmentStatus || "").toLocaleLowerCase("en-IN").includes("fulfilled");

  if (step === "ordered") return "done";
  if (step === "paid") return paid ? "done" : "current";
  if (step === "packed") {
    if (shipped || fulfilled) return "done";
    if (paid) return "current";
    return "todo";
  }
  if (shipped) return "done";
  if (fulfilled) return "current";
  return "todo";
}

export default function TrackOrderForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [orderNumber, setOrderNumber] = useState("#");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    setOrder(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const normalizedNumber = formatOrderInput(String(formData.get("orderNumber") || ""));
    setOrderNumber(normalizedNumber);

    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: normalizedNumber,
          email: formData.get("email"),
          company: formData.get("company"),
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        order?: TrackedOrder;
      };
      if (!response.ok) throw new Error(result.error || "Please try again.");
      if (!result.order) throw new Error(result.error || "Please try again.");
      setOrder(result.order);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Please try again.");
    }
  }

  const hasTracking = Boolean(
    order?.shipments.some((shipment) => shipment.trackingNumber || shipment.trackingUrl),
  );

  return (
    <div className="track-order-panel">
      <form
        className="contact-form track-order-form"
        onSubmit={submit}
        aria-busy={status === "loading"}
      >
        <label>
          Order number
          <input
            name="orderNumber"
            value={orderNumber}
            onChange={(event) => setOrderNumber(formatOrderInput(event.target.value))}
            onBlur={() => setOrderNumber((current) => formatOrderInput(current))}
            autoComplete="off"
            required
            maxLength={40}
            placeholder="#1001"
            inputMode="text"
            aria-describedby="track-order-number-hint"
          />
        </label>
        <p className="track-order-hint" id="track-order-number-hint">
          Starts with # — same as your confirmation email.
        </p>
        <label>
          Email used at checkout
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={160}
          />
        </label>
        <label className="contact-honeypot" aria-hidden="true">
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
        <button
          className="contact-submit"
          type="submit"
          disabled={status === "loading" || orderNumber.replace(/^#/, "").length < 1}
        >
          {status === "loading" ? "Checking…" : "Track order"}
        </button>
        {message ? (
          <p
            className={`contact-status ${status === "error" ? "is-error" : ""}`}
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {message}
          </p>
        ) : null}
      </form>

      {order ? (
        <section
          className={`track-order-result ${hasTracking ? "has-tracking" : "is-preparing"}`}
          aria-live="polite"
        >
          <header className="track-order-result-header">
            <p className="eyebrow dark">ORDER {withHash(order.orderName)}</p>
            <h2>{headlineForOrder(order)}</h2>
            <p className="track-order-summary">
              {hasTracking
                ? "Courier details from your shipment are below."
                : "Payment is confirmed. Your parcel is being packed — tracking appears here as soon as a courier AWB is added in Shopify."}
            </p>
          </header>

          <ol className="track-order-steps" aria-label="Order progress">
            {(
              [
                ["ordered", "Ordered"],
                ["paid", "Paid"],
                ["packed", "Packing"],
                ["shipped", "Shipped"],
              ] as const
            ).map(([id, label]) => (
              <li key={id} className={`is-${stepState(order, id)}`}>
                <span>{label}</span>
              </li>
            ))}
          </ol>

          <dl className="track-order-meta is-compact">
            {formatDate(order.orderedAt) ? (
              <div>
                <dt>Ordered</dt>
                <dd>{formatDate(order.orderedAt)}</dd>
              </div>
            ) : null}
            {order.financialStatus ? (
              <div>
                <dt>Payment</dt>
                <dd>{order.financialStatus}</dd>
              </div>
            ) : null}
          </dl>

          {!order.shipments.length ? (
            <div className="track-order-empty">
              <p className="eyebrow dark">TRACKING</p>
              <h3>No courier ID yet</h3>
              <p>
                Shopify has not created a fulfillment for {withHash(order.orderName)}.
                Once the team fulfills the order with a tracking number, AWB,
                courier name and live updates will show here automatically.
              </p>
              <Link className="button button-light" href="/contact-us">
                Contact Dawn Cares
              </Link>
            </div>
          ) : (
            order.shipments.map((shipment, index) => (
              <article
                className="track-shipment"
                key={`${shipment.trackingNumber ?? "shipment"}-${index}`}
              >
                <div className="track-shipment-top">
                  <p className="eyebrow dark">
                    SHIPMENT {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3>{shipment.status}</h3>
                </div>
                <dl className="track-order-meta">
                  {shipment.courier ? (
                    <div>
                      <dt>Courier</dt>
                      <dd>{shipment.courier}</dd>
                    </div>
                  ) : null}
                  {shipment.trackingNumber ? (
                    <div>
                      <dt>Tracking number</dt>
                      <dd>{shipment.trackingNumber}</dd>
                    </div>
                  ) : null}
                  {formatDate(shipment.updatedAt) ? (
                    <div>
                      <dt>Updated</dt>
                      <dd>{formatDate(shipment.updatedAt)}</dd>
                    </div>
                  ) : null}
                </dl>
                {shipment.trackingUrl ? (
                  <a
                    className="button button-light track-shipment-link"
                    href={shipment.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open courier tracking
                  </a>
                ) : null}
                {shipment.items.length ? (
                  <ul className="track-shipment-items">
                    {shipment.items.map((item) => (
                      <li key={`${item.title}-${item.quantity}`}>
                        {item.title}
                        <span>×{item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {shipment.updates.length ? (
                  <ol className="track-shipment-updates">
                    {shipment.updates.map((update, updateIndex) => (
                      <li key={`${update.at}-${updateIndex}`}>
                        <strong>{update.status}</strong>
                        <span>
                          {[formatDate(update.at), update.city].filter(Boolean).join(" · ")}
                        </span>
                        <p>{update.message}</p>
                      </li>
                    ))}
                  </ol>
                ) : shipment.trackingNumber ? (
                  <p className="track-shipment-note">
                    Tracking ID is live. Scan-by-scan updates appear when the courier
                    starts reporting movement.
                  </p>
                ) : (
                  <p className="track-shipment-note">
                    Shipment started, but no tracking number was attached yet.
                  </p>
                )}
              </article>
            ))
          )}
        </section>
      ) : null}
    </div>
  );
}
