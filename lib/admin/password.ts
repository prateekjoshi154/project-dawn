const PASSWORD_ALGORITHM = "PBKDF2";
const PASSWORD_DIGEST = "SHA-256";
const PASSWORD_ITERATIONS = 210_000;
const PASSWORD_KEY_LENGTH = 32;
const MINIMUM_PASSWORD_LENGTH = 12;

const encoder = new TextEncoder();

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

async function derivePassword(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    PASSWORD_ALGORITHM,
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: PASSWORD_ALGORITHM,
      hash: PASSWORD_DIGEST,
      iterations,
      salt: salt as BufferSource,
    },
    key,
    PASSWORD_KEY_LENGTH * 8,
  );
  return new Uint8Array(bits);
}

export function normalizeAdminPasswordHash(value: string | undefined): string {
  let normalized = (value ?? "").replace(/^\uFEFF/, "").trim();
  const hasMatchingQuotes =
    (normalized.startsWith('"') && normalized.endsWith('"')) ||
    (normalized.startsWith("'") && normalized.endsWith("'"));

  if (hasMatchingQuotes) normalized = normalized.slice(1, -1).trim();
  return normalized.replace(/\s+/g, "");
}

export function hasValidAdminPasswordHash(value: string | undefined): boolean {
  const [algorithm, iterationValue, saltValue, hashValue, extra] =
    normalizeAdminPasswordHash(value).split("$");
  const iterations = Number(iterationValue);
  return Boolean(
    algorithm === "pbkdf2_sha256" &&
      !extra &&
      Number.isSafeInteger(iterations) &&
      iterations >= 210_000 &&
      saltValue &&
      hashValue,
  );
}

export async function createAdminPasswordHash(password: string): Promise<string> {
  if (password.length < MINIMUM_PASSWORD_LENGTH) {
    throw new Error(
      `Admin passwords must contain at least ${MINIMUM_PASSWORD_LENGTH} characters.`,
    );
  }
  if (password.length > 256) {
    throw new Error("Admin passwords cannot exceed 256 characters.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(18));
  const derived = await derivePassword(password, salt, PASSWORD_ITERATIONS);
  return [
    "pbkdf2_sha256",
    String(PASSWORD_ITERATIONS),
    base64UrlEncode(salt),
    base64UrlEncode(derived),
  ].join("$");
}

export async function verifyAdminPasswordHash(
  password: string,
  configuredHash: string | undefined,
): Promise<boolean> {
  const encoded = normalizeAdminPasswordHash(configuredHash);
  if (!encoded || password.length < 12 || password.length > 256) return false;

  const [algorithm, iterationValue, saltValue, hashValue, extra] =
    encoded.split("$");
  const iterations = Number(iterationValue);
  if (
    !hasValidAdminPasswordHash(encoded) ||
    algorithm !== "pbkdf2_sha256" ||
    extra ||
    !saltValue ||
    !hashValue
  ) {
    return false;
  }

  try {
    const actual = await derivePassword(
      password,
      base64UrlDecode(saltValue),
      iterations,
    );
    return constantTimeEqual(actual, base64UrlDecode(hashValue));
  } catch {
    return false;
  }
}
