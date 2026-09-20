import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { ProductReview } from "./reviews";

type JudgeMeEnvironment = {
  JUDGEME_SHOP_DOMAIN?: string;
  JUDGEME_PRIVATE_API_TOKEN?: string;
  NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?: string;
};

type JudgeMeReview = {
  id?: number | string;
  rating?: number;
  title?: string | null;
  body?: string | null;
  created_at?: string;
  verified?: boolean;
  verified_buyer?: boolean;
  helpful_count?: number;
  has_published_videos?: boolean;
  reviewer?: { name?: string } | null;
  reviewer_name?: string;
  pictures?: Array<{ urls?: { compact?: string; original?: string }; url?: string; hidden?: boolean }>;
};

async function environment(): Promise<JudgeMeEnvironment> {
  const processValues: JudgeMeEnvironment = {
    JUDGEME_SHOP_DOMAIN: process.env.JUDGEME_SHOP_DOMAIN,
    JUDGEME_PRIVATE_API_TOKEN: process.env.JUDGEME_PRIVATE_API_TOKEN,
    NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN,
  };
  try {
    const { env } = await getCloudflareContext({ async: true });
    return { ...processValues, ...(env as unknown as JudgeMeEnvironment) };
  } catch {
    return processValues;
  }
}
function numericProductId(productId: string) {
  const value = productId.split("/").pop()?.split("?")[0] ?? "";
  if (!/^\d+$/.test(value)) throw new Error("Invalid Shopify product ID.");
  return value;
}

async function configuration() {
  const env = await environment();
  const shopDomain = (env.JUDGEME_SHOP_DOMAIN ?? env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ?? "")
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  const apiToken = (env.JUDGEME_PRIVATE_API_TOKEN ?? "").trim();
  return shopDomain && apiToken ? { shopDomain, apiToken } : null;
}

function normalizeReview(review: JudgeMeReview): ProductReview | null {
  const rating = Number(review.rating ?? 0);
  if (!review.id || rating < 1 || rating > 5) return null;
  return {
    id: String(review.id),
    rating,
    title: (review.title ?? "").trim(),
    body: (review.body ?? "").trim(),
    reviewerName: (review.reviewer?.name ?? review.reviewer_name ?? "DAWN customer").trim(),
    createdAt: review.created_at ?? "",
    verified: Boolean(review.verified ?? review.verified_buyer),
    helpfulCount: Math.max(0, Number(review.helpful_count ?? 0)),
    pictures: (review.pictures ?? [])
      .filter((picture) => !picture.hidden)
      .map((picture) => picture.urls?.original ?? picture.urls?.compact ?? picture.url ?? "")
      .filter(Boolean),
    hasVideo: Boolean(review.has_published_videos),
  };
}

async function judgeMeRequest(path: string, init?: RequestInit) {
  const config = await configuration();
  if (!config) return null;
  const url = new URL(`https://api.judge.me/api/v1/${path}`);
  url.searchParams.set("shop_domain", config.shopDomain);
  url.searchParams.set("api_token", config.apiToken);
  const response = await fetch(url, { ...init, cache: "no-store" });
  if (!response.ok) throw new Error(`Judge.me request failed (${response.status}).`);
  return response;
}

export async function getProductReviews(shopifyProductId: string) {
  const externalId = numericProductId(shopifyProductId);
  const productResponse = await judgeMeRequest(`products/-1?external_id=${encodeURIComponent(externalId)}`);
  if (!productResponse) return null;
  const productPayload = await productResponse.json() as { product?: { id?: number | string } };
  const internalId = productPayload.product?.id;
  if (!internalId) return [];

  const reviews: ProductReview[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const response = await judgeMeRequest(
      `reviews?product_id=${encodeURIComponent(String(internalId))}&published=true&per_page=100&page=${page}`,
    );
    if (!response) return null;
    const payload = await response.json() as { reviews?: JudgeMeReview[] };
    const batch = payload.reviews ?? [];
    reviews.push(...batch.map(normalizeReview).filter((review): review is ProductReview => Boolean(review)));
    if (batch.length < 100) break;
  }
  return reviews;
}

export async function createProductReview(input: {
  productId: string;
  name: string;
  email: string;
  rating: number;
  title: string;
  body: string;
  pictureUrls?: string[];
}) {
  const config = await configuration();
  if (!config) return null;

  const response = await fetch("https://judge.me/api/v1/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      shop_domain: config.shopDomain,
      api_token: config.apiToken,
      platform: "shopify",
      id: numericProductId(input.productId),
      name: input.name,
      email: input.email,
      rating: input.rating,
      title: input.title,
      body: input.body,
      ...(input.pictureUrls?.length ? { picture_urls: input.pictureUrls } : {}),
    }),
  });

  const text = await response.text();
  console.log("Judge.me create review", response.status, text.slice(0, 500));

  let payload: { error?: unknown; errors?: unknown } | null = null;
  try { payload = JSON.parse(text); } catch {}

  if (!response.ok || payload?.error || payload?.errors) {
    throw new Error(`Judge.me review submission failed (${response.status}): ${text.slice(0, 300)}`);
  }
  return true;
}
