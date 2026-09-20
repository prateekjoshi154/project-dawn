import { NextRequest, NextResponse } from "next/server";
import { createProductReview, getProductReviews } from "../../../lib/judgeme.server";

export const runtime = "nodejs";

function clean(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}
function productId(value: unknown) {
  const id = clean(value, 100);
  return /^(gid:\/\/shopify\/Product\/)?\d+$/.test(id) ? id : "";
}
function pictureUrls(value: unknown, origin: string) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 1) return null;
  const urls = value.filter((item): item is string => typeof item === "string");
  if (urls.length !== value.length) return null;
  return urls.every((value) => {
    try {
      const url = new URL(value);
      return url.origin === origin && /^\/api\/reviews\/images\/review-images\/[a-f0-9-]+\.(?:jpg|jpeg|png)$/.test(url.pathname);
    } catch { return false; }
  }) ? urls : null;
}

export async function GET(request: NextRequest) {
  const id = productId(request.nextUrl.searchParams.get("productId"));
  if (!id) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
  try {
    const reviews = await getProductReviews(id);
    return NextResponse.json(
      { configured: reviews !== null, reviews: reviews ?? [] },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } },
    );
  } catch (error) {
    console.error("Judge.me review retrieval failed", error);
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  let data: Record<string, unknown>;
  try { data = (await request.json()) as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Please complete the review form." }, { status: 400 }); }

  if (clean(data.company, 100)) return NextResponse.json({ ok: true });
  const id = productId(data.productId);
  const name = clean(data.name, 80);
  const email = clean(data.email, 160).toLowerCase();
  const title = clean(data.title, 120);
  const body = clean(data.body, 3000);
  const rating = Number(data.rating);
  const pictures = pictureUrls(data.pictureUrls, request.nextUrl.origin);
  if (!id || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !title || !body || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Please complete every review field." }, { status: 400 });
  }
  if (!pictures) return NextResponse.json({ error: "Invalid review image." }, { status: 400 });
  try {
    const created = await createProductReview({ productId: id, name, email, title, body, rating, pictureUrls: pictures });
    if (!created) return NextResponse.json({ error: "Reviews are still being configured." }, { status: 503 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Judge.me review submission failed", error);
    return NextResponse.json({ error: "We could not submit your review. Please try again." }, { status: 502 });
  }
}
