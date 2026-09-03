import "server-only";

import {
  ShopifyAdminError,
  shopifyAdminErrorMessage,
  shopifyAdminRequest,
} from "./admin.server";

const ORDER_TRACK_SCOPES = ["read_orders"] as const;

export type TrackedShipmentUpdate = {
  at: string | null;
  status: string;
  message: string;
  city: string | null;
};

export type TrackedShipment = {
  status: string;
  courier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  updatedAt: string | null;
  items: Array<{ title: string; quantity: number }>;
  updates: TrackedShipmentUpdate[];
};

export type TrackedOrder = {
  orderName: string;
  orderedAt: string | null;
  financialStatus: string | null;
  fulfillmentStatus: string | null;
  shipments: TrackedShipment[];
};

type ShopifyOrderTrackData = {
  orders: {
    edges: Array<{
      node: {
        id: string;
        name: string;
        email: string | null;
        displayFinancialStatus: string | null;
        displayFulfillmentStatus: string | null;
        processedAt: string | null;
        customer: { email: string | null } | null;
        fulfillments: Array<{
          status: string | null;
          updatedAt: string | null;
          trackingInfo: Array<{
            company: string | null;
            number: string | null;
            url: string | null;
          }>;
          events?: {
            nodes: Array<{
              status: string | null;
              message: string | null;
              happenedAt: string | null;
              city: string | null;
            }>;
          } | null;
          fulfillmentLineItems: {
            edges: Array<{
              node: {
                quantity: number;
                lineItem: {
                  title: string | null;
                  variantTitle: string | null;
                } | null;
              };
            }>;
          };
        }>;
      };
    }>;
  };
};

const ORDER_TRACK_QUERY = `#graphql
  query DawnTrackOrder($query: String!) {
    orders(first: 5, query: $query, sortKey: CREATED_AT, reverse: true) {
      edges {
        node {
          id
          name
          email
          displayFinancialStatus
          displayFulfillmentStatus
          processedAt
          customer {
            email
          }
          fulfillments {
            status
            updatedAt
            trackingInfo {
              company
              number
              url
            }
            events(first: 20) {
              nodes {
                status
                message
                happenedAt
                city
              }
            }
            fulfillmentLineItems(first: 30) {
              edges {
                node {
                  quantity
                  lineItem {
                    title
                    variantTitle
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

function normalizeEmail(value: string) {
  return value.trim().toLocaleLowerCase("en-IN");
}

export function normalizeOrderNumber(value: string) {
  const trimmed = value.trim().replace(/\s+/g, "");
  if (!trimmed) return "";
  return trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
}

function humanizeStatus(value: string | null | undefined) {
  if (!value) return "Unknown";
  return value
    .trim()
    .toLocaleLowerCase("en-IN")
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toLocaleUpperCase("en-IN") + part.slice(1))
    .join(" ");
}

function orderEmails(order: ShopifyOrderTrackData["orders"]["edges"][number]["node"]) {
  return [order.email, order.customer?.email]
    .filter((value): value is string => Boolean(value?.trim()))
    .map(normalizeEmail);
}

function mapShipment(
  fulfillment: ShopifyOrderTrackData["orders"]["edges"][number]["node"]["fulfillments"][number],
): TrackedShipment {
  const tracking = fulfillment.trackingInfo[0] ?? null;
  const updates = (fulfillment.events?.nodes ?? [])
    .map((event) => ({
      at: event.happenedAt,
      status: humanizeStatus(event.status),
      message: event.message?.trim() || humanizeStatus(event.status),
      city: event.city?.trim() || null,
    }))
    .filter((event) => event.message);

  const items = fulfillment.fulfillmentLineItems.edges.map(({ node }) => {
    const title = [node.lineItem?.title, node.lineItem?.variantTitle]
      .filter(Boolean)
      .join(" / ");
    return {
      title: title || "Item",
      quantity: node.quantity,
    };
  });

  return {
    status: humanizeStatus(fulfillment.status),
    courier: tracking?.company?.trim() || null,
    trackingNumber: tracking?.number?.trim() || null,
    trackingUrl: tracking?.url?.trim() || null,
    updatedAt: fulfillment.updatedAt,
    items,
    updates,
  };
}

function mapOrder(
  order: ShopifyOrderTrackData["orders"]["edges"][number]["node"],
): TrackedOrder {
  return {
    orderName: order.name,
    orderedAt: order.processedAt,
    financialStatus: order.displayFinancialStatus
      ? humanizeStatus(order.displayFinancialStatus)
      : null,
    fulfillmentStatus: order.displayFulfillmentStatus
      ? humanizeStatus(order.displayFulfillmentStatus)
      : null,
    shipments: order.fulfillments.map(mapShipment),
  };
}

export async function findOrderForTracking(input: {
  orderNumber: string;
  email: string;
}): Promise<TrackedOrder | null> {
  const orderNumber = normalizeOrderNumber(input.orderNumber);
  const email = normalizeEmail(input.email);
  if (!orderNumber || !email) return null;

  const query = `name:#${orderNumber} OR name:${orderNumber}`;

  let data: ShopifyOrderTrackData;
  try {
    data = await shopifyAdminRequest<
      ShopifyOrderTrackData,
      { query: string }
    >(ORDER_TRACK_QUERY, { query }, { requiredScopes: ORDER_TRACK_SCOPES });
  } catch (cause) {
    if (cause instanceof ShopifyAdminError && cause.status === 403) {
      throw new ShopifyAdminError(
        "Order tracking is being configured. Please email Dawn Cares with your order number.",
        503,
      );
    }
    throw new ShopifyAdminError(
      shopifyAdminErrorMessage(
        cause,
        "Order lookup is temporarily unavailable.",
      ),
      cause instanceof ShopifyAdminError ? cause.status : 502,
    );
  }

  const matched = data.orders.edges
    .map((edge) => edge.node)
    .find((order) => {
      const names = [normalizeOrderNumber(order.name), order.name.replace(/^#/, "")];
      const numberMatches = names.includes(orderNumber);
      const emailMatches = orderEmails(order).includes(email);
      return numberMatches && emailMatches;
    });

  return matched ? mapOrder(matched) : null;
}
