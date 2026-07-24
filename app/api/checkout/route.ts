import { getStorefrontCatalog } from "../../../lib/catalog-service";

export const runtime = "edge";

type CheckoutLine = {
  productId?: unknown;
  quantity?: unknown;
  size?: unknown;
};

const SAFE_SIZE = /^(XS|S|M|L|XL|XXL)$/;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json({ error: "Expected JSON" }, { status: 415 });
  }

  let body: { items?: CheckoutLine[] };
  try {
    body = (await request.json()) as { items?: CheckoutLine[] };
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
    return Response.json({ error: "Cart must contain between 1 and 20 items" }, { status: 400 });
  }

  const { products } = await getStorefrontCatalog();
  const validated = [];
  for (const line of body.items) {
    if (
      typeof line.productId !== "string" ||
      typeof line.quantity !== "number" ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 5 ||
      typeof line.size !== "string" ||
      !SAFE_SIZE.test(line.size)
    ) {
      return Response.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const product = products.find((candidate) => candidate.id === line.productId);
    if (!product || !product.sizes.includes(line.size)) {
      return Response.json({ error: "Product or size is unavailable" }, { status: 409 });
    }

    validated.push({
      productId: product.id,
      name: product.name,
      quantity: line.quantity,
      size: line.size,
      unitPricePaise: product.pricePaise,
      lineTotalPaise: product.pricePaise * line.quantity,
    });
  }

  const subtotalPaise = validated.reduce((total, line) => total + line.lineTotalPaise, 0);
  const shippingPaise = subtotalPaise >= 149900 ? 0 : 9900;
  const totalPaise = subtotalPaise + shippingPaise;

  return Response.json(
    {
      checkoutId: crypto.randomUUID(),
      status: "prototype_ready",
      currency: "INR",
      items: validated,
      subtotalPaise,
      shippingPaise,
      totalPaise,
      message: "Server validation passed. A payment session will be created here after a gateway is selected.",
    },
    {
      status: 201,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
