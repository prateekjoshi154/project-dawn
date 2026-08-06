"use client";

import { deleteContentSectionAction } from "../actions";
import { AdminSubmitButton } from "../AdminSubmitButton";

export function ContentDeleteForm({
  csrf,
  id,
  page,
  title,
}: {
  csrf: string;
  id: string;
  page: string;
  title: string;
}) {
  return (
    <form
      action={deleteContentSectionAction}
      className="admin-inline-danger"
      onSubmit={(event) => {
        if (!window.confirm(`Permanently delete “${title}” and its rollback history?`)) {
          event.preventDefault();
        }
      }}
    >
      <input name="csrf" type="hidden" value={csrf} />
      <input name="id" type="hidden" value={id} />
      <input name="page" type="hidden" value={page} />
      <AdminSubmitButton
        className=""
        label="Permanently delete section"
        pendingLabel="Deleting…"
      />
    </form>
  );
}
