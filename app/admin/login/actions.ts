"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  assertLoginAllowed,
  clearLoginAttempts,
  createAdminSession,
  getAdminRole,
  verifyAdminPassword,
} from "@/lib/admin/auth.server";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const requestHeaders = await headers();
  const identity = `${requestHeaders.get("cf-connecting-ip") ?? requestHeaders.get("x-forwarded-for") ?? "unknown"}:${email}`;
  let error = "";

  try {
    await assertLoginAllowed(identity);
    const [role, validPassword] = await Promise.all([
      Promise.resolve(getAdminRole(email)),
      verifyAdminPassword(password),
    ]);
    if (!role || !validPassword) throw new Error("Invalid email or password.");
    await createAdminSession(email);
    clearLoginAttempts(identity);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "Sign in failed.";
  }

  if (error) redirect(`/admin/login?error=${encodeURIComponent(error)}`);
  redirect("/admin");
}
