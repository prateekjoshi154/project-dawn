import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ReviewImageObject = { body: ReadableStream; httpMetadata?: { contentType?: string; cacheControl?: string } };
type ReviewImagesBucket = { get: (key: string) => Promise<ReviewImageObject | null> };

function validKey(key: string) {
  return /^review-images\/[a-f0-9-]+\.(?:jpg|jpeg|png)$/.test(key);
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!validKey(key)) return new NextResponse(null, { status: 404 });
  try {
    const { env } = await getCloudflareContext({ async: true });
    const bucket = (env as unknown as { REVIEW_IMAGES?: ReviewImagesBucket }).REVIEW_IMAGES;
    const image = await bucket?.get(key);
    if (!image) return new NextResponse(null, { status: 404 });
    return new NextResponse(image.body, { headers: { "Content-Type": image.httpMetadata?.contentType ?? "application/octet-stream", "Cache-Control": image.httpMetadata?.cacheControl ?? "public, max-age=31536000, immutable" } });
  } catch (error) {
    console.error("Review image retrieval failed", error);
    return new NextResponse(null, { status: 502 });
  }
}
