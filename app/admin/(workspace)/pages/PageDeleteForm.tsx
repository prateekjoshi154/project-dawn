"use client";

import { deletePageAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";

export function PageDeleteForm({
  csrf,
  id,
  title,
  handle,
}: {
  csrf: string;
  id: string;
  title: string;
  handle: string;
}) {
  return (
    <form
      action={deletePageAction}
      className="admin-inline-danger"
      onSubmit={(event) => {
        if (!window.confirm(`Permanently delete the Shopify page “${title}”?`)) {
          event.preventDefault();
        }
      }}
    >
      <input name="csrf" type="hidden" value={csrf} />
      <input name="id" type="hidden" value={id} />
      <input name="handle" type="hidden" value={handle} />
      <AdminSubmitButton className="" label="Permanently delete page" pendingLabel="Deleting…" />
    </form>
  );
}
