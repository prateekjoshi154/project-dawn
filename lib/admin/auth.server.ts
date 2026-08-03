import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export type AdminRole = "owner" | "editor" | "viewer";

export type AdminSession = {
  email: string;
  role: AdminRole;
  csrf: string;
  expiresAt: number;
};

type SessionPayload = {
  v: 1;
  email: string;
  role: AdminRole;
  csrf: string;
  exp: number;
};

const SESSION_SECONDS = 8 * 60 * 60;
const PASSWORD_ALGORITHM = "pbkdf2_sha256";
const MINIMUM_PASSWORD_ITERATIONS = 210_000;
const encoder = new TextEncoder();

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function sessionCookieName() {
  return process.env.NODE_ENV === "production"
    ? "__Host-dawn_admin"
    : "dawn_admin";
}

function base64UrlEncode(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function sessionSecret() {
  const value = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!value || value.length < 32) return null;
  return value;
}

function allowedEmails(name: string) {
  return new Set(
    (process.env[name] ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function getAdminRole(emailValue: string): AdminRole | null {
  const email = emailValue.trim().toLowerCase();
  if (!email || !allowedEmails("ADMIN_ALLOWED_EMAILS").has(email)) return null;
  if (allowedEmails("ADMIN_OWNER_EMAILS").has(email)) return "owner";
  if (allowedEmails("ADMIN_VIEWER_EMAILS").has(email)) return "viewer";
  return "editor";
}

export function getAdminAuthConfigurationStatus() {
  return {
    sessionSecretConfigured: Boolean(sessionSecret()),
    passwordHashConfigured: Boolean(process.env.ADMIN_PASSWORD_HASH?.trim()),
    allowedEmailCount: allowedEmails("ADMIN_ALLOWED_EMAILS").size,
    ownerEmailCount: allowedEmails("ADMIN_OWNER_EMAILS").size,
  };
}

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array) {
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

async function signSession(payload: SessionPayload) {
  const secret = sessionSecret();
  if (!secret) throw new Error("Admin sessions are not configured.");
  const body = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = base64UrlEncode(await hmac(body, secret));
  return `${body}.${signature}`;
}

async function readSignedSession(value: string | undefined): Promise<AdminSession | null> {
  const secret = sessionSecret();
  if (!secret || !value) return null;
  const [body, signature, extra] = value.split(".");
  if (!body || !signature || extra) return null;

  let suppliedSignature: Uint8Array;
  try {
    suppliedSignature = base64UrlDecode(signature);
  } catch {
    return null;
  }
  const expectedSignature = await hmac(body, secret);
  if (!constantTimeEqual(suppliedSignature, expectedSignature)) return null;

  try {
    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(body)),
    ) as Partial<SessionPayload>;
    if (
      payload.v !== 1 ||
      typeof payload.email !== "string" ||
      typeof payload.csrf !== "string" ||
      typeof payload.exp !== "number" ||
      !["owner", "editor", "viewer"].includes(payload.role ?? "") ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    const role = getAdminRole(payload.email);
    if (!role || role !== payload.role) return null;
    return {
      email: payload.email,
      role,
      csrf: payload.csrf,
      expiresAt: payload.exp,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return readSignedSession(cookieStore.get(sessionCookieName())?.value);
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

function roleLevel(role: AdminRole) {
  return role === "owner" ? 3 : role === "editor" ? 2 : 1;
}

export async function requireAdminAction(
  formData: FormData,
  minimumRole: AdminRole = "editor",
) {
  const session = await getAdminSession();
  if (!session) throw new Error("Your admin session has expired. Sign in again.");
  if (roleLevel(session.role) < roleLevel(minimumRole)) {
    throw new Error("Your admin role does not allow this change.");
  }
  const suppliedCsrf = String(formData.get("csrf") ?? "");
  if (!suppliedCsrf || suppliedCsrf !== session.csrf) {
    throw new Error("The admin security token is invalid. Refresh and try again.");
  }
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("host");
  if (origin && host) {
    const originHost = new URL(origin).host;
    if (originHost !== host) throw new Error("Cross-site admin request blocked.");
  }
  return session;
}

function randomToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

export async function createAdminSession(emailValue: string) {
  const email = emailValue.trim().toLowerCase();
  const role = getAdminRole(email);
  if (!role || !sessionSecret()) throw new Error("Admin access is not configured.");
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    v: 1,
    email,
    role,
    csrf: randomToken(),
    exp: now + SESSION_SECONDS,
  };
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName(), await signSession(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return payload;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName(), "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(0),
  });
}

async function derivePassword(
  password: string,
  salt: Uint8Array,
  iterations: number,
) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(salt), iterations },
      key,
      256,
    ),
  );
}

export async function verifyAdminPassword(password: string) {
  const encoded = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!encoded || password.length < 12 || password.length > 256) return false;
  const [algorithm, iterationValue, saltValue, hashValue, extra] = encoded.split("$");
  const iterations = Number(iterationValue);
  if (
    algorithm !== PASSWORD_ALGORITHM ||
    extra ||
    !Number.isSafeInteger(iterations) ||
    iterations < MINIMUM_PASSWORD_ITERATIONS ||
    !saltValue ||
    !hashValue
  ) {
    return false;
  }
  try {
    const actual = await derivePassword(password, base64UrlDecode(saltValue), iterations);
    return constantTimeEqual(actual, base64UrlDecode(hashValue));
  } catch {
    return false;
  }
}

export async function assertLoginAllowed(identity: string) {
  const key = identity.trim().toLowerCase().slice(0, 320) || "unknown";
  const now = Date.now();
  const existing = loginAttempts.get(key);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  if (existing.count >= 8) throw new Error("Too many sign-in attempts. Try again later.");
  existing.count += 1;
}

export function clearLoginAttempts(identity: string) {
  loginAttempts.delete(identity.trim().toLowerCase().slice(0, 320));
}
