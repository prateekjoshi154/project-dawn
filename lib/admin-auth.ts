import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import {
  getChatGPTUser,
  requireChatGPTUser,
  type ChatGPTUser,
} from "../app/chatgpt-auth";
import { adminUsers } from "../db/schema";

export type AdminRole = "owner" | "editor" | "fulfilment" | "support";

export type AdminSession = {
  id: string | null;
  displayName: string;
  email: string;
  role: AdminRole;
};

type AdminEnvironment = {
  ADMIN_ALLOWED_EMAILS?: string;
};

type AdminRecord = {
  id: string;
  displayName: string;
  email: string;
  role: string;
  status: string;
};

export async function requireAdmin(
  returnTo = "/admin",
): Promise<AdminSession> {
  const user = await requireChatGPTUser(returnTo);
  const admin = await resolveAdmin(user);
  if (admin) return admin;

  notFound();
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const user = await getChatGPTUser();
  if (!user) return null;

  return resolveAdmin(user);
}

function canBootstrapAdmin(email: string, allowlist: Set<string>): boolean {
  return allowlist.has(email);
}

async function resolveAdmin(
  user: ChatGPTUser,
): Promise<AdminSession | null> {
  const email = normalizeEmail(user.email);
  let record: AdminRecord | undefined;
  let db: ReturnType<typeof import("../db")["getDb"]> | undefined;

  try {
    const databaseModule = await import("../db");
    db = databaseModule.getDb();
    [record] = await db
      .select({
        id: adminUsers.id,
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
      return null;
    }

    return {
      id: record.id,
      displayName: record.displayName,
      email: record.email,
      role: record.role,
    };
  }

  const allowlist = await bootstrapAdminEmails();
  if (canBootstrapAdmin(email, allowlist)) {
    const bootstrapId = `admin_${crypto.randomUUID()}`;
    if (db) {
      try {
        await db
          .insert(adminUsers)
          .values({
            id: bootstrapId,
            email,
            displayName: user.fullName ?? user.displayName,
            role: "owner",
            status: "active",
          })
          .onConflictDoNothing({ target: adminUsers.email });

        [record] = await db
          .select({
            id: adminUsers.id,
            displayName: adminUsers.displayName,
            email: adminUsers.email,
            role: adminUsers.role,
            status: adminUsers.status,
          })
          .from(adminUsers)
          .where(eq(adminUsers.email, email))
          .limit(1);
      } catch {
        // The allowlist remains a safe temporary bootstrap path. D1-backed
        // write actions separately require a persisted admin id.
      }
    }

    return {
      id: record?.id ?? null,
      displayName:
        record?.displayName ?? user.fullName ?? user.displayName,
      email,
      role: "owner",
    };
  }

  return null;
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
