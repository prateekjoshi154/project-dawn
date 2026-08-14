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
  catch { return NextResponse.json({ error: "Please complete the form and try again." }, { status: 400 }); }

  if (clean(data.company, 100)) return NextResponse.json({ ok: true });
  const name = clean(data.name, 80);
  const email = clean(data.email, 160).toLowerCase();
  const phone = clean(data.phone, 30);
  const comment = clean(data.comment, 3000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !comment) return NextResponse.json({ error: "Please complete each field with valid details." }, { status: 400 });

  try {
    const { env } = await getCloudflareContext({ async: true });
    const apiKey = (env as unknown as { RESEND_API_KEY?: string }).RESEND_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Contact email is being configured. Please email Dawn Cares directly." }, { status: 503 });
    const text = `New DAWN contact request\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${comment}`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        to: ["dawncares@dawnclothing.in"],
        from: "DAWN website <website@forms.dawnclothing.in>",
        reply_to: email,
        subject: `DAWN contact: ${name}`,
        text,
        html: `<h1>New DAWN contact request</h1><p><strong>Name:</strong> ${escapeHtml(name)}<br /><strong>Email:</strong> ${escapeHtml(email)}<br /><strong>Phone:</strong> ${escapeHtml(phone)}</p><p><strong>Message</strong><br />${escapeHtml(comment).replace(/\n/g, "<br />")}</p>`,
      }),
    });
    if (!response.ok) throw new Error(`Resend delivery failed (${response.status})`);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Contact form delivery failed", error);
    return NextResponse.json({ error: "We could not send that message. Please email Dawn Cares directly." }, { status: 502 });
  }
}
