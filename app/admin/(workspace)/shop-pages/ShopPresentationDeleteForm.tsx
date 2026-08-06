"use client";

import {
  deleteShopCollectionGroupAction,
  deleteShopPagePresentationAction,
} from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";

export function ShopPresentationDeleteForm({
  csrf,
  id,
  title,
  pageHandle,
  kind = "presentation",
}: {
  csrf: string;
  id: string;
  title: string;
  pageHandle: string;
  kind?: "presentation" | "group";
}) {
  const isGroup = kind === "group";

  return (
    <form
      action={isGroup ? deleteShopCollectionGroupAction : deleteShopPagePresentationAction}
      className="admin-inline-danger"
      onSubmit={(event) => {
        const prompt = isGroup
          ? `Remove the "${title}" product group from this DAWN page? The Shopify collection and products will stay untouched.`
          : `Remove the custom DAWN banner and layout for "${title}"? The Shopify collection and products will stay untouched.`;
        if (!window.confirm(prompt)) event.preventDefault();
      }}
    >
      <input name="csrf" type="hidden" value={csrf} />
      <input name="id" type="hidden" value={id} />
      <input
        name={isGroup ? "pageHandle" : "collectionHandle"}
        type="hidden"
        value={pageHandle}
      />
      <AdminSubmitButton
        className=""
        label={isGroup ? "Remove product group" : "Remove custom presentation"}
        pendingLabel="Removing…"
      />
    </form>
  );
}
