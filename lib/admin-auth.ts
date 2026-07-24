import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireChatGPTUser } from "../app/chatgpt-auth";
import { adminUsers } from "../db/schema";

export type AdminRole = "owner" | "editor" | "fulfilment" | "support";

export type AdminSession = {
  displayName: string;
  email: string;
  role: AdminRole;
};

type AdminEnvironment = {
  ADMIN_ALLOWED_EMAILS?: string;
};

type AdminRecord = {
  displayName: string;
  email: string;
  role: string;
  status: string;
};

export async function requireAdmin(
  returnTo = "/admin",
): Promise<AdminSession> {
  const user = await requireChatGPTUser(returnTo);
  const email = normalizeEmail(user.email);
  let record: AdminRecord | undefined;

  try {
    const { getDb } = await import("../db");
    [record] = await getDb()
      .select({
        displayName: adminUsers.displayName,
        email: adminUsers.email,
        role: adminUsers.role,
        status: adminUsers.status,
      })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);
  } catch {
    // The environment allowlist safely bootstraps the first owner before D1 is
    // available or seeded. Access still fails closed when no match exists.
  }

  if (record) {
    if (record.status !== "active" || !isAdminRole(record.role)) {
      notFound();
    }

    return {
      displayName: record.displayName,
      email: record.email,
      role: record.role,
    };
  }

  if ((await bootstrapAdminEmails()).has(email)) {
    return {
      displayName: user.fullName ?? user.displayName,
      email,
      role: "owner",
    };
  }

  notFound();
}

async function bootstrapAdminEmails(): Promise<Set<string>> {
  let value = process.env.ADMIN_ALLOWED_EMAILS;

  try {
    const { env } = await import("cloudflare:workers");
    value = (env as typeof env & AdminEnvironment).ADMIN_ALLOWED_EMAILS ?? value;
  } catch {
    // Local server-render tests do not provide the Cloudflare module.
  }

  return new Set(
    (value ?? "")
      .split(",")
      .map(normalizeEmail)
      .filter(Boolean),
  );
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isAdminRole(value: string): value is AdminRole {
  return ["owner", "editor", "fulfilment", "support"].includes(value);
}
