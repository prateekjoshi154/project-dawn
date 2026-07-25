import {
  createProductDraft,
  ProductDraftError,
} from "../../../../lib/admin-product-service";
import {
  authorizeAdminRequest,
  jsonError,
} from "../../../../lib/admin-request";
import { validateProductDraft } from "../../../../lib/product-draft-input";

export const runtime = "edge";

const MAX_BODY_BYTES = 32_768;

export async function POST(request: Request) {
  const authorization = await authorizeAdminRequest(request, [
    "owner",
    "editor",
  ]);
  if (!authorization.ok) return authorization.response;

  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return jsonError("Send product details as JSON.", 415);
  }

  const body = await readLimitedBody(request, MAX_BODY_BYTES);
  if (body === null) {
    return jsonError("The product draft is too large.", 413);
  }

  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return jsonError("The product details could not be read.", 400);
  }

  const validation = validateProductDraft(input);
  if (!validation.ok) {
    return jsonError("Check the highlighted details.", 400, validation.fields);
  }

  try {
    const product = await createProductDraft(
      validation.value,
      authorization.admin,
    );

    return Response.json(
      { ok: true, product },
      {
        status: product.created ? 201 : 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (error) {
    if (error instanceof ProductDraftError) {
      return jsonError(
        error.code === "ADMIN_NOT_PERSISTED"
          ? "The database owner account is not ready yet."
          : "The draft could not be saved. Please try again.",
        503,
      );
    }

    return jsonError("The draft could not be saved. Please try again.", 503);
  }
}

async function readLimitedBody(
  request: Request,
  maximumBytes: number,
): Promise<string | null> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maximumBytes) {
    return null;
  }
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maximumBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(bytes);
}
