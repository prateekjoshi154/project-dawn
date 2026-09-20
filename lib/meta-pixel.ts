import type { Product } from "./catalog";

export const META_PIXEL_ID = "2580549695712701";
export const META_PIXEL_BOOTSTRAP = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');window._dawnMetaPixelInitialized=true;`;

type MetaEventName = "PageView" | "ViewContent" | "AddToCart";

type MetaWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  _dawnMetaPixelInitialized?: boolean;
  _dawnMetaPageUrl?: string;
  _dawnMetaViewContentKey?: string;
};

function metaWindow() {
  return window as MetaWindow;
}

function numericShopifyId(gid: string) {
  return gid.split("/").pop()?.split("?")[0] ?? gid;
}

export function shopifyMetaContentId(productId: string, variantId: string) {
  return `shopify_IN_${numericShopifyId(productId)}_${numericShopifyId(variantId)}`;
}

export function trackMetaPageView(url: string) {
  const target = metaWindow();
  if (typeof target.fbq !== "function" || target._dawnMetaPageUrl === url) return;
  target.fbq("track", "PageView");
  target._dawnMetaPageUrl = url;
  target._dawnMetaViewContentKey = undefined;
}

function productEventParameters(
  product: Product,
  variantId: string,
  pricePaise: number,
  quantity: number,
) {
  const productId = product.shopify?.productId;
  if (!productId) return null;
  const contentId = shopifyMetaContentId(productId, variantId);
  const itemPrice = pricePaise / 100;
  return {
    content_ids: [contentId],
    content_name: product.name,
    content_type: "product",
    contents: [{ id: contentId, quantity, item_price: itemPrice }],
    value: itemPrice * quantity,
    currency: "INR",
  };
}

export function trackMetaViewContent(
  product: Product,
  variantId: string,
  pricePaise: number,
) {
  const parameters = productEventParameters(product, variantId, pricePaise, 1);
  const target = metaWindow();
  if (
    !parameters ||
    typeof target.fbq !== "function" ||
    target._dawnMetaPageUrl !== window.location.href
  ) return false;
  const key = `${window.location.href}:${parameters.content_ids[0]}`;
  if (target._dawnMetaViewContentKey === key) return true;
  target.fbq("track", "ViewContent", parameters);
  target._dawnMetaViewContentKey = key;
  return true;
}

export function trackMetaAddToCart(
  product: Product,
  variantId: string,
  pricePaise: number,
  quantity: number,
) {
  trackMetaProductEvent("AddToCart", product, variantId, pricePaise, quantity);
}

function trackMetaProductEvent(
  event: MetaEventName,
  product: Product,
  variantId: string,
  pricePaise: number,
  quantity: number,
) {
  const parameters = productEventParameters(product, variantId, pricePaise, quantity);
  const target = metaWindow();
  if (!parameters || typeof target.fbq !== "function") return;
  target.fbq("track", event, parameters);
}
