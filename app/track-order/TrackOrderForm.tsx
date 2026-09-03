"use client";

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

export default function TrackOrderForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    setOrder(null);
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: formData.get("orderNumber"),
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
            autoComplete="off"
            required
            maxLength={40}
            placeholder="#1001"
            inputMode="text"
          />
        </label>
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
          disabled={status === "loading"}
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
        <section className="track-order-result" aria-live="polite">
          <header className="track-order-result-header">
            <p className="eyebrow dark">ORDER {order.orderName}</p>
            <h2>
              {order.fulfillmentStatus || "Order found"}
            </h2>
            <dl className="track-order-meta">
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
              {order.fulfillmentStatus ? (
                <div>
                  <dt>Fulfillment</dt>
                  <dd>{order.fulfillmentStatus}</dd>
                </div>
              ) : null}
            </dl>
          </header>

          {!order.shipments.length ? (
            <div className="track-order-empty">
              <p>
                This order is confirmed, but a courier shipment has not been
                created yet. You will get tracking details by email when it ships.
              </p>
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
                ) : (
                  <p className="track-shipment-note">
                    Latest courier scan details will appear here once the carrier
                    starts reporting movement. Use the courier link above for live updates.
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
