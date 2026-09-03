const DEFAULT_STOREFRONT_API_VERSION = "2026-07";

export type ShopifyGraphQLError = {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: Array<string | number>;
  extensions?: Record<string, unknown>;
};

type ShopifyGraphQLResponse<TData> = {
  data?: TData;
  errors?: ShopifyGraphQLError[];
};

export type ShopifyStorefrontRequestOptions = {
  buyerIp?: string;
  cache?: RequestCache;
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
  signal?: AbortSignal;
};

export class ShopifyStorefrontError extends Error {
  readonly status: number;
  readonly graphQLErrors: ShopifyGraphQLError[];

  constructor(
    message: string,
    status: number,
    graphQLErrors: ShopifyGraphQLError[] = [],
  ) {
    super(message);
    this.name = "ShopifyStorefrontError";
    this.status = status;
    this.graphQLErrors = graphQLErrors;
  }
}

function normalizeShopDomain(value: string | undefined) {
  const domain = value?.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain)) {
    throw new ShopifyStorefrontError(
      "Shopify Storefront API is not configured with a valid store domain.",
      500,
    );
  }

  return domain.toLowerCase();
}

function getStorefrontConfiguration() {
  const domain = normalizeShopDomain(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN,
  );
  const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN?.trim();
  const publicToken =
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN?.trim();
  const apiVersion =
    process.env.SHOPIFY_STOREFRONT_API_VERSION?.trim() ||
    DEFAULT_STOREFRONT_API_VERSION;

  if (!privateToken && !publicToken) {
    throw new ShopifyStorefrontError(
      "Shopify Storefront API is not configured with an access token.",
      500,
    );
  }

  return {
    apiVersion,
    domain,
    privateToken,
    publicToken,
  };
}

export async function shopifyStorefrontRequest<
  TData,
  TVariables extends Record<string, unknown> = Record<string, never>,
>(
  query: string,
  variables?: TVariables,
  options: ShopifyStorefrontRequestOptions = {},
): Promise<TData> {
  const configuration = getStorefrontConfiguration();
  const headers = new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
  });

  if (configuration.privateToken) {
    headers.set(
      "Shopify-Storefront-Private-Token",
      configuration.privateToken,
    );

    if (options.buyerIp) {
      headers.set("Shopify-Storefront-Buyer-IP", options.buyerIp);
    }
  } else if (configuration.publicToken) {
    headers.set(
      "X-Shopify-Storefront-Access-Token",
      configuration.publicToken,
    );
  }

  const response = await fetch(
    `https://${configuration.domain}/api/${configuration.apiVersion}/graphql.json`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables: variables ?? {} }),
      cache: options.cache ?? "force-cache",
      next: options.next,
      // Fail fast on Workers so slow Shopify calls fall back instead of 500ing the page.
      signal: options.signal ?? AbortSignal.timeout(8_000),
    },
  );

  let payload: ShopifyGraphQLResponse<TData>;

  try {
    payload = (await response.json()) as ShopifyGraphQLResponse<TData>;
  } catch {
    throw new ShopifyStorefrontError(
      `Shopify Storefront API returned an invalid response (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (!response.ok || payload.errors?.length || !payload.data) {
    const message = payload.errors?.length
      ? payload.errors.map((error) => error.message).join("; ")
      : `Shopify Storefront API request failed (HTTP ${response.status}).`;

    throw new ShopifyStorefrontError(
      message,
      response.status,
      payload.errors,
    );
  }

  return payload.data;
}
