"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin/auth.server";
import { getMagicConfiguration } from "@/lib/checkout/razorpay.server";
import { saveCheckoutPreference } from "@/lib/checkout/settings.server";

export async function saveCheckoutAction(formData: FormData) {
  let error = "";
  try {
    await requireAdminAction(formData, "owner");
    const provider = String(formData.get("provider") ?? "");
    if (provider !== "native" && provider !== "razorpay") throw new Error("Choose Native or Magic checkout.");
    if (provider === "razorpay" && !getMagicConfiguration()) throw new Error("Magic checkout must be configured for this environment first.");
    const host = (await headers()).get("host");
    if (!host) throw new Error("The website environment could not be identified.");
    await saveCheckoutPreference(host, provider);
    revalidatePath("/admin/checkout");
  } catch (cause) {
    error = cause instanceof Error && /role|session|security|configured|Choose|environment|preference|permissions/i.test(cause.message)
      ? cause.message : "Checkout preference could not be saved. Please check the Shopify connection.";
  }
  redirect(`/admin/checkout?${error ? `error=${encodeURIComponent(error)}` : "saved=Checkout%20preference%20saved."}`);
}
