import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function clean(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>\"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  let data: Record<string, unknown>;
  try { data = (await request.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 }); }

  if (clean(data.company, 100)) return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  const email = clean(data.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  try {
    const { env } = await getCloudflareContext({ async: true });
    const apiKey = (env as unknown as { RESEND_API_KEY?: string }).RESEND_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "The list is being configured. Please try again shortly." }, { status: 503 });

    const contactResponse = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, unsubscribed: false }),
    });
    const alreadySubscribed = contactResponse.status === 409;
    if (!contactResponse.ok && !alreadySubscribed) throw new Error(`Resend contact storage failed (${contactResponse.status})`);

    if (!alreadySubscribed) {
      const notification = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          to: ["dawncares@dawnclothing.in"],
          from: "DAWN website <website@forms.dawnclothing.in>",
          reply_to: email,
          subject: "New DAWN signal signup",
          text: `A new subscriber joined the DAWN signal list.\n\nEmail: ${email}`,
          html: `<h1>New DAWN signal signup</h1><p><strong>Email:</strong> ${escapeHtml(email)}</p>`,
        }),
      });
      if (!notification.ok) console.error(`Signal signup notification failed (${notification.status})`);
    }

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Signal signup failed", error);
    return NextResponse.json({ error: "We could not add you right now. Please try again." }, { status: 502 });
  }
}
