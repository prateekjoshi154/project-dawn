import { NextRequest, NextResponse } from "next/server";
import { ShopifyAdminError } from "@/lib/shopify/admin.server";
import {
  findOrderForTracking,
  normalizeOrderNumber,
} from "@/lib/shopify/orders.server";

export const runtime = "nodejs";

function clean(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let data: Record<string, unknown>;
  try {
    data = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Please complete the form and try again." },
      { status: 400 },
    );
  }

  if (clean(data.company, 100)) {
    return NextResponse.json({ ok: true, order: null }, { headers: { "Cache-Control": "no-store" } });
  }

  const orderNumber = normalizeOrderNumber(clean(data.orderNumber, 40));
  const email = clean(data.email, 160).toLocaleLowerCase("en-IN");

  if (!orderNumber || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid order number and the email used at checkout." },
      { status: 400 },
    );
  }

  try {
    const order = await findOrderForTracking({ orderNumber, email });
    if (!order) {
      return NextResponse.json(
        {
          error:
            "We could not find an order with that number and email. Check the details from your confirmation mail, or email Dawn Cares.",
        },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { order },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (cause) {
    console.error("Order tracking lookup failed", cause);
    const status = cause instanceof ShopifyAdminError ? cause.status : 502;
    const message =
      cause instanceof ShopifyAdminError
        ? cause.message
        : "Tracking is temporarily unavailable. Please try again or email Dawn Cares.";
    return NextResponse.json(
      { error: message },
      { status: status >= 400 && status < 600 ? status : 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
