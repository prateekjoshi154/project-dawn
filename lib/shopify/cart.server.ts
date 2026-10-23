import "server-only";

import type { CartDiscountView, CartLineView, CartView } from "@/lib/cart";
import { shopifyStorefrontRequest } from "@/lib/shopify/storefront.server";

type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

type ShopifyCartLine = {
  id: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
  cost: {
    totalAmount: ShopifyMoney;
  };
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    quantityAvailable: number | null;
    selectedOptions: Array<{
      name: string;
      value: string;
    }>;
    price: ShopifyMoney;
    image: ShopifyImage | null;
    product: {
      id: string;
      title: string;
      handle: string;
    };
  };
};

type ShopifyCartDiscountApplication = {
  __typename:
    | "CartAutomaticDiscountApplication"
    | "CartCodeDiscountApplication"
    | "CartCustomDiscountApplication";
  title?: string;
  code?: string;
  targetType: "LINE_ITEM" | "SHIPPING_LINE";
  totalAllocatedAmount: ShopifyMoney;
};

export type ShopifyCart = {
  id: string;
  note: string | null;
  attributes: Array<{ key: string; value: string }>;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  discountCodes: Array<{ code: string; applicable: boolean }>;
  discountApplications: ShopifyCartDiscountApplication[];
  lines: {
    nodes: ShopifyCartLine[];
  };
};

type CartMutationPayload = {
  cart: ShopifyCart | null;
  userErrors: Array<{
    field: string[] | null;
    message: string;
    code?: string | null;
  }>;
  warnings: Array<{
    code: string;
    target: string;
    message: string;
  }>;
};

const AVAILABILITY_WARNING_CODES = new Set([
  "MERCHANDISE_NOT_ENOUGH_STOCK",
  "MERCHANDISE_OUT_OF_STOCK",
  "PRODUCT_UNAVAILABLE_IN_BUYER_LOCATION",
]);

export class ShopifyCartAvailabilityError extends Error {
  readonly cart: ShopifyCart | null;

  constructor(cart: ShopifyCart | null) {
    super("This item is currently unavailable. Please choose another size or product.");
    this.name = "ShopifyCartAvailabilityError";
    this.cart = cart;
  }
}

const CART_FIELDS = `
  fragment DawnCart on Cart {
    id
    note
    attributes { key value }
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
      totalAmount {
        amount
        currencyCode
      }
    }
    discountCodes {
      code
      applicable
    }
    discountApplications {
      __typename
      targetType
      totalAllocatedAmount { amount currencyCode }
      ... on CartAutomaticDiscountApplication { title }
      ... on CartCodeDiscountApplication { code }
      ... on CartCustomDiscountApplication { title }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        attributes { key value }
        cost {
          totalAmount {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            quantityAvailable
            selectedOptions {
              name
              value
            }
            price {
              amount
              currencyCode
            }
            image {
              url
              altText
              width
              height
            }
            product {
              id
              title
              handle
            }
          }
        }
      }
    }
  }
`;

const CART_QUERY = `
  ${CART_FIELDS}
  query DawnCart($id: ID!) {
    cart(id: $id) {
      ...DawnCart
    }
  }
`;

const CART_CREATE_MUTATION = `
  ${CART_FIELDS}
  mutation DawnCartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        ...DawnCart
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        target
        message
      }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  ${CART_FIELDS}
  mutation DawnCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...DawnCart
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        target
        message
      }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  ${CART_FIELDS}
  mutation DawnCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...DawnCart
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        target
        message
      }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  ${CART_FIELDS}
  mutation DawnCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...DawnCart
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        target
        message
      }
    }
  }
`;

const CART_DISCOUNT_CODES_UPDATE_MUTATION = `
  ${CART_FIELDS}
  mutation DawnCartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]!) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart { ...DawnCart }
      userErrors { field message code }
      warnings { code target message }
    }
  }
`;

function requireCart(
  payload: CartMutationPayload,
  options: { allowAvailabilityWarnings?: boolean } = {},
): ShopifyCart {
  if (payload.userErrors.length > 0) {
    throw new Error(payload.userErrors[0]?.message || "Shopify rejected the cart update.");
  }

  if (
    !options.allowAvailabilityWarnings &&
    payload.warnings.some((warning) =>
      AVAILABILITY_WARNING_CODES.has(warning.code),
    )
  ) {
    throw new ShopifyCartAvailabilityError(payload.cart);
  }

  if (!payload.cart) {
    throw new Error("Shopify did not return an updated cart.");
  }

  return payload.cart;
}

export async function getShopifyCart(
  cartId: string,
  buyerIp?: string,
): Promise<ShopifyCart | null> {
  const data = await shopifyStorefrontRequest<
    { cart: ShopifyCart | null },
    { id: string }
  >(CART_QUERY, { id: cartId }, { buyerIp, cache: "no-store" });

  return data.cart;
}

export async function createShopifyCart(
  merchandiseId: string,
  quantity: number,
  buyerIp?: string,
): Promise<ShopifyCart> {
  const data = await shopifyStorefrontRequest<
    { cartCreate: CartMutationPayload },
    {
      input: {
        lines: Array<{ merchandiseId: string; quantity: number }>;
      };
    }
  >(
    CART_CREATE_MUTATION,
    {
      input: {
        lines: [{ merchandiseId, quantity }],
      },
    },
    { buyerIp, cache: "no-store" },
  );

  return requireCart(data.cartCreate);
}

export async function addShopifyCartLine(
  cartId: string,
  merchandiseId: string,
  quantity: number,
  buyerIp?: string,
): Promise<ShopifyCart> {
  const data = await shopifyStorefrontRequest<
    { cartLinesAdd: CartMutationPayload },
    {
      cartId: string;
      lines: Array<{ merchandiseId: string; quantity: number }>;
    }
  >(
    CART_LINES_ADD_MUTATION,
    {
      cartId,
      lines: [{ merchandiseId, quantity }],
    },
    { buyerIp, cache: "no-store" },
  );

  return requireCart(data.cartLinesAdd);
}

export async function updateShopifyCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
  buyerIp?: string,
): Promise<ShopifyCart> {
  const data = await shopifyStorefrontRequest<
    { cartLinesUpdate: CartMutationPayload },
    {
      cartId: string;
      lines: Array<{ id: string; quantity: number }>;
    }
  >(
    CART_LINES_UPDATE_MUTATION,
    {
      cartId,
      lines: [{ id: lineId, quantity }],
    },
    { buyerIp, cache: "no-store" },
  );

  return requireCart(data.cartLinesUpdate);
}

export async function removeShopifyCartLine(
  cartId: string,
  lineId: string,
  buyerIp?: string,
): Promise<ShopifyCart> {
  return removeShopifyCartLines(cartId, [lineId], buyerIp);
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[],
  buyerIp?: string,
): Promise<ShopifyCart> {
  const data = await shopifyStorefrontRequest<
    { cartLinesRemove: CartMutationPayload },
    { cartId: string; lineIds: string[] }
  >(
    CART_LINES_REMOVE_MUTATION,
    {
      cartId,
      lineIds,
    },
    { buyerIp, cache: "no-store" },
  );

  // Removing invalid lines is itself the recovery action. Shopify warnings are
  // non-blocking, so the returned cart is authoritative when userErrors is empty.
  return requireCart(data.cartLinesRemove, { allowAvailabilityWarnings: true });
}

export async function updateShopifyCartDiscountCodes(
  cartId: string,
  discountCodes: string[],
  buyerIp?: string,
): Promise<ShopifyCart> {
  const data = await shopifyStorefrontRequest<
    { cartDiscountCodesUpdate: CartMutationPayload },
    { cartId: string; discountCodes: string[] }
  >(
    CART_DISCOUNT_CODES_UPDATE_MUTATION,
    { cartId, discountCodes },
    { buyerIp, cache: "no-store" },
  );

  return requireCart(data.cartDiscountCodesUpdate, {
    allowAvailabilityWarnings: true,
  });
}

export function getUnavailableShopifyCartLineIds(cart: ShopifyCart): string[] {
  return cart.lines.nodes
    .filter(
      (line) =>
        line.quantity <= 0 ||
        !line.merchandise.availableForSale ||
        (line.merchandise.quantityAvailable !== null &&
          line.quantity > line.merchandise.quantityAvailable),
    )
    .map((line) => line.id);
}

export function toCartView(cart: ShopifyCart): CartView {
  const lines: CartLineView[] = cart.lines.nodes
    .filter((line) => line.quantity > 0)
    .map((line) => ({
      id: line.id,
      quantity: line.quantity,
      merchandiseId: line.merchandise.id,
      title: line.merchandise.product.title,
      variantTitle: line.merchandise.title,
      handle: line.merchandise.product.handle,
      availableForSale: line.merchandise.availableForSale,
      quantityAvailable: line.merchandise.quantityAvailable,
      selectedOptions: line.merchandise.selectedOptions,
      image: line.merchandise.image,
      unitPrice: line.merchandise.price,
      total: line.cost.totalAmount,
    }));

  const discounts: CartDiscountView[] = cart.discountApplications.map(
    (discount) => ({
      type:
        discount.__typename === "CartCodeDiscountApplication"
          ? "code"
          : discount.__typename === "CartAutomaticDiscountApplication"
            ? "automatic"
            : "custom",
      title:
        discount.title?.trim() || discount.code?.trim() || "Shopify discount",
      code: discount.code?.trim() || null,
      targetType: discount.targetType,
      amount: discount.totalAllocatedAmount,
    }),
  );
  const discountAmount = discounts.reduce(
    (total, discount) => total + Number(discount.amount.amount || 0),
    0,
  );
  const preDiscountSubtotal = lines.reduce(
    (total, line) => total + Number(line.unitPrice.amount || 0) * line.quantity,
    0,
  );

  return {
    totalQuantity: lines.reduce((total, line) => total + line.quantity, 0),
    lines,
    subtotal: cart.cost.subtotalAmount,
    preDiscountSubtotal: {
      amount: preDiscountSubtotal.toFixed(2),
      currencyCode: cart.cost.subtotalAmount.currencyCode,
    },
    total: cart.cost.totalAmount,
    discounts,
    discountTotal: {
      amount: discountAmount.toFixed(2),
      currencyCode: cart.cost.totalAmount.currencyCode,
    },
    appliedCodes: cart.discountCodes
      .filter((discount) => discount.applicable)
      .map((discount) => discount.code),
  };
}
