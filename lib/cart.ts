export type CartMoney = {
  amount: string;
  currencyCode: string;
};

export type CartLineView = {
  id: string;
  quantity: number;
  merchandiseId: string;
  title: string;
  variantTitle: string;
  handle: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  image: {
    url: string;
    altText: string | null;
    width: number | null;
    height: number | null;
  } | null;
  unitPrice: CartMoney;
  total: CartMoney;
};

export type CartDiscountView = {
  type: "automatic" | "code" | "custom";
  title: string;
  code: string | null;
  targetType: "LINE_ITEM" | "SHIPPING_LINE";
  amount: CartMoney;
};

export type CartView = {
  totalQuantity: number;
  lines: CartLineView[];
  subtotal: CartMoney;
  preDiscountSubtotal: CartMoney;
  total: CartMoney;
  discounts: CartDiscountView[];
  discountTotal: CartMoney;
  appliedCodes: string[];
};
