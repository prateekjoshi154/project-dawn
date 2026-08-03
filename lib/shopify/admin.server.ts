import "server-only";

const DEFAULT_ADMIN_API_VERSION = "2026-07";

type ShopifyAdminGraphQLResponse<TData> = {
  data?: TData;
  errors?: Array<{ message: string }>;
};

export class ShopifyAdminError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ShopifyAdminError";
    this.status = status;
  }
}

function normalizeShopDomain(value: string | undefined) {
  const domain = value?.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain)) {
    throw new ShopifyAdminError(
      "Shopify Admin API is not configured with a valid store domain.",
    );
  }

  return domain.toLowerCase();
}

function getShopifyAdminConfiguration() {
  const domain = normalizeShopDomain(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN,
  );
  const token = process.env.SHOPIFY_ADMIN_API_TOKEN?.trim();
  const apiVersion =
    process.env.SHOPIFY_ADMIN_API_VERSION?.trim() ||
    process.env.SHOPIFY_STOREFRONT_API_VERSION?.trim() ||
    DEFAULT_ADMIN_API_VERSION;

  if (!token) {
    throw new ShopifyAdminError(
      "Shopify Admin API is not configured. Add the server-only Admin API token before using content controls.",
      503,
    );
  }

  return { apiVersion, domain, token };
}

export function getShopifyAdminConfigurationStatus() {
  return {
    domainConfigured: Boolean(
      process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.trim(),
    ),
    tokenConfigured: Boolean(process.env.SHOPIFY_ADMIN_API_TOKEN?.trim()),
    apiVersion:
      process.env.SHOPIFY_ADMIN_API_VERSION?.trim() ||
      process.env.SHOPIFY_STOREFRONT_API_VERSION?.trim() ||
      DEFAULT_ADMIN_API_VERSION,
  };
}

export async function shopifyAdminRequest<
  TData,
  TVariables extends Record<string, unknown> = Record<string, never>,
>(query: string, variables?: TVariables): Promise<TData> {
  const configuration = getShopifyAdminConfiguration();
  const response = await fetch(
    `https://${configuration.domain}/admin/api/${configuration.apiVersion}/graphql.json`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": configuration.token,
      },
      body: JSON.stringify({ query, variables: variables ?? {} }),
      cache: "no-store",
    },
  );

  let payload: ShopifyAdminGraphQLResponse<TData>;
  try {
    payload = (await response.json()) as ShopifyAdminGraphQLResponse<TData>;
  } catch {
    throw new ShopifyAdminError(
      `Shopify Admin API returned an invalid response (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (!response.ok || payload.errors?.length || !payload.data) {
    const message = payload.errors?.length
      ? payload.errors.map((error) => error.message).join("; ")
      : `Shopify Admin API request failed (HTTP ${response.status}).`;
    throw new ShopifyAdminError(message, response.status);
  }

  return payload.data;
}
