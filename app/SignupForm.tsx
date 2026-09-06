"use client";

import { FormEvent, useState } from "react";

type SignupStatus = "idle" | "sending" | "sent" | "error";

export default function SignupForm() {
  const [status, setStatus] = useState<SignupStatus>("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.get("email"), company: formData.get("company") }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Please try again.");
      form.reset();
      setStatus("sent");
      setMessage("You’re on the list.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Please try again.");
    }
  }

  return (
    <>
      <form onSubmit={submit} aria-busy={status === "sending"}>
        <label className="sr-only" htmlFor="signal-email">Email address</label>
        <input id="signal-email" name="email" type="email" placeholder="EMAIL ADDRESS" autoComplete="email" required maxLength={160} />
        <label className="contact-honeypot" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
        <button type="submit" disabled={status === "sending"}>{status === "sending" ? "JOINING…" : "JOIN THE LIST"}</button>
      </form>
      <p className="consent">Join for DAWN product and release updates. You can unsubscribe at any time.</p>
      {message ? <p className={`signup-status ${status === "error" ? "is-error" : ""}`} role={status === "error" ? "alert" : "status"} aria-live="polite">{message}</p> : null}
    </>
  );
}
