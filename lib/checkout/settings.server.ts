import "server-only";
import { shopifyAdminRequest, ShopifyAdminError } from "../shopify/admin.server";
import { checkoutSettingsHandle } from "./razorpay-core";

const TYPE = "dawn_checkout_settings";
export type CheckoutProvider = "native" | "razorpay";
type UserError = { message: string };

export async function getCheckoutPreference(host: string): Promise<{ provider: CheckoutProvider; readable: boolean }> {
  try {
    const { handle, environment } = await checkoutSettingsHandle(host);
    const data = await shopifyAdminRequest<{
      metaobjectByHandle: { fields: Array<{ key: string; value: string | null }> } | null;
    }, { handle: { type: string; handle: string } }>(`#graphql
      query DawnCheckoutPreference($handle: MetaobjectHandleInput!) {
        metaobjectByHandle(handle: $handle) { fields { key value } }
      }
    `, { handle: { type: TYPE, handle } });
    const fields = new Map(data.metaobjectByHandle?.fields.map((field) => [field.key, field.value]));
    return { provider: fields.get("environment") === environment && fields.get("provider") === "razorpay" ? "razorpay" : "native", readable: true };
  } catch {
    // Unavailable settings must never unexpectedly activate a payment provider.
    return { provider: "native", readable: false };
  }
}

export async function saveCheckoutPreference(host: string, provider: CheckoutProvider) {
  if (provider !== "native" && provider !== "razorpay") throw new ShopifyAdminError("Choose Native or Magic checkout.", 400);
  const { handle, environment } = await checkoutSettingsHandle(host);
  const definition = await shopifyAdminRequest<{ metaobjectDefinitionByType: { id: string } | null }, { type: string }>(`#graphql
    query DawnCheckoutSettingsDefinition($type: String!) { metaobjectDefinitionByType(type: $type) { id } }
  `, { type: TYPE });
  if (!definition.metaobjectDefinitionByType) {
    const result = await shopifyAdminRequest<{
      metaobjectDefinitionCreate: { userErrors: UserError[] };
    }, { definition: Record<string, unknown> }>(`#graphql
      mutation DawnCreateCheckoutSettings($definition: MetaobjectDefinitionCreateInput!) {
        metaobjectDefinitionCreate(definition: $definition) { userErrors { message } }
      }
    `, { definition: {
      name: "DAWN checkout settings", type: TYPE, access: { storefront: "NONE" },
      fieldDefinitions: [
        { name: "Environment", key: "environment", type: "single_line_text_field", required: true },
        { name: "Checkout provider", key: "provider", type: "single_line_text_field", required: true },
      ],
    } });
    if (result.metaobjectDefinitionCreate.userErrors.length) throw new ShopifyAdminError("Checkout settings could not be created. Check Shopify metaobject permissions.", 400);
  }
  const result = await shopifyAdminRequest<{
    metaobjectUpsert: { metaobject: { id: string } | null; userErrors: UserError[] };
  }, { handle: { type: string; handle: string }; metaobject: { fields: Array<{ key: string; value: string }> } }>(`#graphql
    mutation DawnSaveCheckoutPreference($handle: MetaobjectHandleInput!, $metaobject: MetaobjectUpsertInput!) {
      metaobjectUpsert(handle: $handle, metaobject: $metaobject) {
        metaobject { id } userErrors { message }
      }
    }
  `, { handle: { type: TYPE, handle }, metaobject: { fields: [
    { key: "environment", value: environment }, { key: "provider", value: provider },
  ] } });
  if (result.metaobjectUpsert.userErrors.length || !result.metaobjectUpsert.metaobject) {
    throw new ShopifyAdminError("Checkout preference could not be saved. Please try again.", 400);
  }
}
