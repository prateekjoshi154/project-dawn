"use client";

import { useEffect, useState } from "react";

export function AdminNotice({
  saved,
  error,
}: {
  saved?: string;
  error?: string;
}) {
  const message = error || saved;
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    // A new server-action result must re-open the reusable toast before its timer starts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(Boolean(message));
    if (!message) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
      const url = new URL(window.location.href);
      url.searchParams.delete("saved");
      url.searchParams.delete("error");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }, 5500);

    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message || !visible) return null;
  return (
    <p
      className={`admin-alert ${error ? "is-error" : "is-success"}`}
      role={error ? "alert" : "status"}
      aria-live="polite"
    >
      {message}
    </p>
  );
}
