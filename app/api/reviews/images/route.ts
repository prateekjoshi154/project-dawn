import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ReviewImagesBucket = {
  put: (key: string, value: Blob, options: { httpMetadata: { contentType: string; cacheControl: string } }) => Promise<unknown>;
};

const acceptedTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"]]);

async function imagesBucket() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as { REVIEW_IMAGES?: ReviewImagesBucket }).REVIEW_IMAGES;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const data = await request.formData().catch(() => null);
  const image = data?.get("image");
  if (!(image instanceof File) || !image.size) return NextResponse.json({ error: "Please choose an image." }, { status: 400 });
  const extension = acceptedTypes.get(image.type);
  if (!extension) return NextResponse.json({ error: "Please attach a JPG or PNG image." }, { status: 400 });
  if (image.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 400 });

  try {
    const bucket = await imagesBucket();
    if (!bucket) return NextResponse.json({ error: "Review photo uploads are being configured." }, { status: 503 });
    const key = `review-images/${crypto.randomUUID()}.${extension}`;
    await bucket.put(key, image, { httpMetadata: { contentType: image.type, cacheControl: "public, max-age=31536000, immutable" } });
    return NextResponse.json({ url: new URL(`/api/reviews/images/${key}`, request.nextUrl.origin).toString() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Review image upload failed", error);
    return NextResponse.json({ error: "We could not upload your photo. Please try again." }, { status: 502 });
  }
}
