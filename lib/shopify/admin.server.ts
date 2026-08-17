import "server-only";

const DEFAULT_ADMIN_API_VERSION = "2026-07";

type ShopifyAdminGraphQLResponse<TData> = {
  data?: TData;
  errors?: Array<{ message: string }>;
};

type ShopifyAdminAccessTokenResponse = {
  access_token?: unknown;
  expires_in?: unknown;
  scope?: unknown;
};

type ShopifyAdminConfiguration = {
  apiVersion: string;
  clientId?: string;
  clientSecret?: string;
  domain: string;
  staticToken?: string;
};

type CachedAdminAccessToken = {
  clientId: string;
  domain: string;
  expiresAt: number;
  scopes: string[] | null;
  token: string;
};

type AdminAccessTokenResult = {
  refreshable: boolean;
  scopes: string[] | null;
  token: string;
};

type PendingAdminAccessToken = {
  clientId: string;
  domain: string;
  promise: Promise<AdminAccessTokenResult>;
};

type ShopifyAdminRequestOptions = {
  requiredScopes?: readonly string[];
};

export type ShopifyAdminScopeStatus = {
  accessTokenAvailable: boolean;
  scopesReported: boolean;
  requiredScopesGranted: boolean;
  missingScopes: string[];
  error: string | null;
};

let cachedAdminAccessToken: CachedAdminAccessToken | undefined;
let pendingAdminAccessToken: PendingAdminAccessToken | undefined;

export class ShopifyAdminError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ShopifyAdminError";
    this.status = status;
  }
}

export function shopifyAdminErrorMessage(cause: unknown, fallback: string) {
  return cause instanceof ShopifyAdminError
    ? `${fallback} ${cause.message}`
    : fallback;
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
  const staticToken = process.env.SHOPIFY_ADMIN_API_TOKEN?.trim();
  const clientId = process.env.SHOPIFY_ADMIN_CLIENT_ID?.trim();
  const clientSecret = process.env.SHOPIFY_ADMIN_CLIENT_SECRET?.trim();
  const apiVersion =
    process.env.SHOPIFY_ADMIN_API_VERSION?.trim() ||
    process.env.SHOPIFY_STOREFRONT_API_VERSION?.trim() ||
    DEFAULT_ADMIN_API_VERSION;

  if (!staticToken && (!clientId || !clientSecret)) {
    throw new ShopifyAdminError(
      "Shopify Admin API is not configured. Add the server-only client credentials before using content controls.",
      503,
    );
  }

  return { apiVersion, clientId, clientSecret, domain, staticToken };
}

export function getShopifyAdminConfigurationStatus() {
  const staticTokenConfigured = Boolean(
    process.env.SHOPIFY_ADMIN_API_TOKEN?.trim(),
  );
  const clientCredentialsConfigured = Boolean(
    process.env.SHOPIFY_ADMIN_CLIENT_ID?.trim() &&
      process.env.SHOPIFY_ADMIN_CLIENT_SECRET?.trim(),
  );

  return {
    authenticationMode: staticTokenConfigured
      ? "static-token"
      : clientCredentialsConfigured
        ? "client-credentials"
        : "missing",
    credentialsConfigured:
      staticTokenConfigured || clientCredentialsConfigured,
    domainConfigured: Boolean(
      process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.trim(),
    ),
    apiVersion:
      process.env.SHOPIFY_ADMIN_API_VERSION?.trim() ||
      process.env.SHOPIFY_STOREFRONT_API_VERSION?.trim() ||
      DEFAULT_ADMIN_API_VERSION,
  };
}

async function getShopifyAdminAccessToken(
  configuration: ShopifyAdminConfiguration,
  forceRefresh = false,
): Promise<AdminAccessTokenResult> {
  if (configuration.staticToken) {
    return { refreshable: false, scopes: null, token: configuration.staticToken };
  }

  const clientId = configuration.clientId;
  const clientSecret = configuration.clientSecret;
  if (!clientId || !clientSecret) {
    throw new ShopifyAdminError(
      "Shopify Admin API client credentials are incomplete.",
      503,
    );
  }

  if (
    !forceRefresh &&
    cachedAdminAccessToken?.domain === configuration.domain &&
    cachedAdminAccessToken.clientId === clientId &&
    cachedAdminAccessToken.expiresAt > Date.now()
  ) {
    return {
      refreshable: true,
      scopes: cachedAdminAccessToken.scopes,
      token: cachedAdminAccessToken.token,
    };
  }

  if (
    pendingAdminAccessToken?.domain === configuration.domain &&
    pendingAdminAccessToken.clientId === clientId
  ) {
    return pendingAdminAccessToken.promise;
  }

  const promise = (async (): Promise<AdminAccessTokenResult> => {
    const response = await fetch(
      `https://${configuration.domain}/admin/oauth/access_token`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "client_credentials",
        }),
        cache: "no-store",
      },
    );

    let payload: ShopifyAdminAccessTokenResponse;
    try {
      payload = (await response.json()) as ShopifyAdminAccessTokenResponse;
    } catch {
      throw new ShopifyAdminError(
        `Shopify authentication returned an invalid response (HTTP ${response.status}).`,
        response.status,
      );
    }

    const token =
      typeof payload.access_token === "string" ? payload.access_token.trim() : "";
    const expiresIn =
      typeof payload.expires_in === "number" ? payload.expires_in : Number.NaN;
    const scopes = typeof payload.scope === "string"
      ? payload.scope
        .split(",")
        .map((scope) => scope.trim().toLocaleLowerCase("en-IN"))
        .filter(Boolean)
      : null;

    if (!response.ok || !token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new ShopifyAdminError(
        `Shopify authentication failed (HTTP ${response.status}).`,
        response.status,
      );
    }

    const refreshBufferSeconds = Math.min(
      300,
      Math.max(5, Math.floor(expiresIn * 0.05)),
    );
    cachedAdminAccessToken = {
      clientId,
      domain: configuration.domain,
      expiresAt:
        Date.now() + Math.max(0, expiresIn - refreshBufferSeconds) * 1000,
      scopes,
      token,
    };

    return { refreshable: true, scopes, token };
  })();

  pendingAdminAccessToken = { clientId, domain: configuration.domain, promise };
  try {
    return await promise;
  } finally {
    if (pendingAdminAccessToken?.promise === promise) {
      pendingAdminAccessToken = undefined;
    }
  }
}

function missingRequiredScopes(
  authentication: AdminAccessTokenResult,
  requiredScopes: readonly string[],
) {
  if (!authentication.scopes?.length) return [];
  return requiredScopes.filter(
    (scope) => !authentication.scopes!.includes(scope.toLocaleLowerCase("en-IN")),
  );
}

export async function getShopifyAdminScopeStatus(
  requiredScopes: readonly string[],
): Promise<ShopifyAdminScopeStatus> {
  try {
    const configuration = getShopifyAdminConfiguration();
    const authentication = await getShopifyAdminAccessToken(configuration);
    const missingScopes = missingRequiredScopes(authentication, requiredScopes);
    return {
      accessTokenAvailable: true,
      scopesReported: authentication.scopes !== null,
      requiredScopesGranted: missingScopes.length === 0,
      missingScopes,
      error: null,
    };
  } catch (cause) {
    return {
      accessTokenAvailable: false,
      scopesReported: false,
      requiredScopesGranted: false,
      missingScopes: [...requiredScopes],
      error: cause instanceof Error ? cause.message : "Shopify Admin authentication could not be checked.",
    };
  }
}

function isRequiredScopeError(
  errors: ShopifyAdminGraphQLResponse<unknown>["errors"],
  requiredScopes: readonly string[],
) {
  const message = errors?.map((error) => error.message).join(" ").toLocaleLowerCase("en-IN") ?? "";
  return requiredScopes.some((scope) => message.includes(scope.toLocaleLowerCase("en-IN"))) ||
    /access denied|not authorized|permission|scope/.test(message);
}

function sendShopifyAdminRequest<TVariables extends Record<string, unknown>>(
  configuration: ShopifyAdminConfiguration,
  token: string,
  query: string,
  variables?: TVariables,
) {
  return fetch(
    `https://${configuration.domain}/admin/api/${configuration.apiVersion}/graphql.json`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({ query, variables: variables ?? {} }),
      cache: "no-store",
    },
  );
}

export async function shopifyAdminRequest<
  TData,
  TVariables extends Record<string, unknown> = Record<string, never>,
>(
  query: string,
  variables?: TVariables,
  options: ShopifyAdminRequestOptions = {},
): Promise<TData> {
  const configuration = getShopifyAdminConfiguration();
  const requiredScopes = options.requiredScopes ?? [];
  let forceRefresh = false;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const authentication = await getShopifyAdminAccessToken(
      configuration,
      forceRefresh,
    );
    const missingScopes = missingRequiredScopes(authentication, requiredScopes);
    if (missingScopes.length) {
      if (authentication.refreshable && !forceRefresh) {
        forceRefresh = true;
        continue;
      }
      throw new ShopifyAdminError(
        `Shopify Admin API token is missing required scope(s): ${missingScopes.join(", ")}.`,
        403,
      );
    }

    const response = await sendShopifyAdminRequest(
      configuration,
      authentication.token,
      query,
      variables,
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

    const retryForAuthentication = response.status === 401;
    const retryForRequiredScope = isRequiredScopeError(
      payload.errors,
      requiredScopes,
    );
    if (
      authentication.refreshable &&
      !forceRefresh &&
      (retryForAuthentication || retryForRequiredScope)
    ) {
      forceRefresh = true;
      continue;
    }

    if (!response.ok || payload.errors?.length || !payload.data) {
      const message = payload.errors?.length
        ? payload.errors.map((error) => error.message).join("; ")
        : `Shopify Admin API request failed (HTTP ${response.status}).`;
      throw new ShopifyAdminError(message, response.status);
    }

    return payload.data;
  }

  throw new ShopifyAdminError("Shopify Admin API authentication retry failed.");
}
