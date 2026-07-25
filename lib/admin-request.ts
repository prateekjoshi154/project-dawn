import type { AdminRole, AdminSession } from "./admin-auth";
import { getAdminSession } from "./admin-auth";

export type AdminRequestResult =
  | { ok: true; admin: AdminSession }
  | { ok: false; response: Response };

export async function authorizeAdminRequest(
  request: Request,
  allowedRoles: AdminRole[],
): Promise<AdminRequestResult> {
  if (!isSameOriginMutation(request)) {
    return {
      ok: false,
      response: jsonError("Request could not be verified.", 403),
    };
  }

  const admin = await getAdminSession();
  if (!admin || !allowedRoles.includes(admin.role)) {
    return {
      ok: false,
      response: jsonError("You are not authorised for this action.", 403),
    };
  }

  return { ok: true, admin };
}

export function jsonError(
  message: string,
  status: number,
  fields?: Record<string, string>,
): Response {
  return Response.json(
    { ok: false, error: message, ...(fields ? { fields } : {}) },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

function isSameOriginMutation(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && !["same-origin", "none"].includes(fetchSite)) return false;

  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const requestUrl = new URL(request.url);
    const originUrl = new URL(origin);

    return originUrl.origin === requestUrl.origin;
  } catch {
    return false;
  }
}
