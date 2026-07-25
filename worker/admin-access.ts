import { createRemoteJWKSet, jwtVerify } from "jose";

const ACCESS_PROVIDER = "cloudflare-access";
const ACCESS_JWT_HEADER = "cf-access-jwt-assertion";
const SITES_EMAIL_HEADER = "oai-authenticated-user-email";
const SITES_FULL_NAME_HEADER = "oai-authenticated-user-full-name";
const SITES_FULL_NAME_ENCODING_HEADER =
  "oai-authenticated-user-full-name-encoding";
const AUTH_HEADERS = [
  SITES_EMAIL_HEADER,
  SITES_FULL_NAME_HEADER,
  SITES_FULL_NAME_ENCODING_HEADER,
];
const MAX_JWT_LENGTH = 16_384;

type AdminAccessEnvironment = {
  AUTH_PROVIDER?: string;
  CLOUDFLARE_ACCESS_SCOPE?: string;
  CLOUDFLARE_ACCESS_TEAM_DOMAIN?: string;
  CLOUDFLARE_ACCESS_AUD?: string;
};

const remoteKeySets = new Map<
  string,
  ReturnType<typeof createRemoteJWKSet>
>();

export async function authenticateAdminRequest(
  request: Request,
  env: AdminAccessEnvironment,
): Promise<Request | Response> {
  if (env.AUTH_PROVIDER !== ACCESS_PROVIDER) return request;

  const url = new URL(request.url);
  if (url.pathname === "/signout-with-chatgpt") {
    return Response.redirect(
      new URL("/cdn-cgi/access/logout", url.origin),
      302,
    );
  }

  const protectsEntireWorker = env.CLOUDFLARE_ACCESS_SCOPE === "all";
  if (!protectsEntireWorker && !isAdminPath(url.pathname)) return request;

  const issuer = validTeamDomain(env.CLOUDFLARE_ACCESS_TEAM_DOMAIN);
  const audience = env.CLOUDFLARE_ACCESS_AUD?.trim();
  if (!issuer || !audience) {
    return authError("Admin authentication is not configured.", 503);
  }

  const token = request.headers.get(ACCESS_JWT_HEADER);
  if (!token || token.length > MAX_JWT_LENGTH) {
    return authError("Admin authentication is required.", 401);
  }

  try {
    const { payload } = await jwtVerify(token, remoteKeySet(issuer), {
      algorithms: ["RS256"],
      issuer,
      audience,
    });
    const email = validEmailClaim(payload.email);
    if (!email) return authError("Admin authentication is invalid.", 403);

    const trustedHeaders = new Headers(request.headers);
    for (const header of AUTH_HEADERS) trustedHeaders.delete(header);
    trustedHeaders.set(SITES_EMAIL_HEADER, email);

    const fullName = validNameClaim(payload.name);
    if (fullName) {
      trustedHeaders.set(
        SITES_FULL_NAME_HEADER,
        encodeURIComponent(fullName),
      );
      trustedHeaders.set(
        SITES_FULL_NAME_ENCODING_HEADER,
        "percent-encoded-utf-8",
      );
    }

    return new Request(request, { headers: trustedHeaders });
  } catch {
    return authError("Admin authentication is invalid.", 403);
  }
}

function isAdminPath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/api/admin" ||
    pathname.startsWith("/api/admin/")
  );
}

function validTeamDomain(value: string | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !url.hostname.endsWith(".cloudflareaccess.com") ||
      url.username ||
      url.password ||
      url.port ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.search ||
      url.hash
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function remoteKeySet(issuer: string) {
  let keySet = remoteKeySets.get(issuer);
  if (!keySet) {
    keySet = createRemoteJWKSet(
      new URL(`${issuer}/cdn-cgi/access/certs`),
    );
    remoteKeySets.set(issuer, keySet);
  }

  return keySet;
}

function validEmailClaim(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (
    email.length === 0 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return null;
  }

  return email;
}

function validNameClaim(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  if (!name || name.length > 160 || /[\u0000-\u001f\u007f]/.test(name)) {
    return null;
  }

  return name;
}

function authError(message: string, status: number): Response {
  return new Response(message, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
