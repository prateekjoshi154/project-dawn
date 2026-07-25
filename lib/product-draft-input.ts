export type ProductDraftInput = {
  requestId: string;
  name: string;
  category: "t-shirts" | "hoodies";
  subtitle: string;
  description: string;
  basePricePaise: number;
  skuPrefix: string;
  sizes: string[];
  colors: string[];
  initialStock: number;
  reorderLevel: number;
  weightGrams: number;
  material: string;
  fit: string;
  care: string;
  badge: string;
  hsnCode: string;
  gstRateBps: number;
};

export type ProductDraftValidation =
  | { ok: true; value: ProductDraftInput }
  | { ok: false; fields: Record<string, string> };

const allowedCategories = new Set(["t-shirts", "hoodies"]);
const allowedSizes = new Set([
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
]);

export function validateProductDraft(
  input: unknown,
): ProductDraftValidation {
  if (!isObject(input)) {
    return { ok: false, fields: { form: "Enter the product details again." } };
  }

  const fields: Record<string, string> = {};
  const requestId = cleanText(input.requestId, 64);
  const name = cleanText(input.name, 90);
  const category = cleanText(input.category, 30);
  const subtitle = cleanText(input.subtitle, 140);
  const description = cleanText(input.description, 1600);
  const skuPrefix = cleanText(input.skuPrefix, 24).toUpperCase();
  const sizes = cleanList(input.sizes).map((size) => size.toUpperCase());
  const colors = cleanList(input.colors);
  const material = cleanText(input.material, 220);
  const fit = cleanText(input.fit, 220);
  const care = cleanText(input.care, 300);
  const badge = cleanText(input.badge, 40);
  const hsnCode = cleanText(input.hsnCode, 8);
  const basePricePaise = cleanInteger(input.basePricePaise);
  const initialStock = cleanInteger(input.initialStock);
  const reorderLevel = cleanInteger(input.reorderLevel);
  const weightGrams = cleanInteger(input.weightGrams);
  const gstRateBps = cleanInteger(input.gstRateBps);

  if (!isUuid(requestId)) fields.form = "Refresh the page and try again.";
  if (name.length < 2) fields.name = "Enter a product name.";
  if (!allowedCategories.has(category)) {
    fields.category = "Choose a valid category.";
  }
  if (description.length < 20) {
    fields.description = "Add a short product description.";
  }
  if (
    !Number.isInteger(basePricePaise) ||
    basePricePaise < 10_000 ||
    basePricePaise > 10_000_000
  ) {
    fields.basePricePaise = "Enter a price between INR 100 and INR 1,00,000.";
  }
  if (!/^[A-Z0-9][A-Z0-9-]{1,23}$/.test(skuPrefix)) {
    fields.skuPrefix = "Use 2-24 letters, numbers or hyphens.";
  }
  if (sizes.length === 0 || sizes.some((size) => !allowedSizes.has(size))) {
    fields.sizes = "Choose at least one valid size.";
  } else if (sizes.length > 8) {
    fields.sizes = "Choose no more than eight sizes.";
  }
  if (
    colors.length === 0 ||
    colors.some((color) => color.length < 2 || color.length > 30)
  ) {
    fields.colors = "Add between one and four colour names.";
  } else if (colors.length > 4) {
    fields.colors = "Add no more than four colour names.";
  }
  if (sizes.length * colors.length > 32) {
    fields.colors = "Keep the first draft to 32 variants or fewer.";
  }
  if (!isRange(initialStock, 0, 100_000)) {
    fields.initialStock = "Enter stock between 0 and 100,000.";
  }
  if (!isRange(reorderLevel, 0, 100_000)) {
    fields.reorderLevel = "Enter a valid low-stock alert quantity.";
  }
  if (reorderLevel > initialStock && initialStock > 0) {
    fields.reorderLevel = "The alert level cannot exceed initial stock.";
  }
  if (!isRange(weightGrams, 0, 5_000)) {
    fields.weightGrams = "Enter a weight between 0 and 5,000 grams.";
  }
  if (!isRange(gstRateBps, 0, 10_000)) {
    fields.gstRateBps = "Enter a GST rate between 0% and 100%.";
  }
  if (hsnCode && !/^\d{4,8}$/.test(hsnCode)) {
    fields.hsnCode = "HSN should contain 4-8 digits.";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    value: {
      requestId,
      name,
      category: category as ProductDraftInput["category"],
      subtitle,
      description,
      basePricePaise,
      skuPrefix,
      sizes: unique(sizes),
      colors: uniqueCaseInsensitive(colors),
      initialStock,
      reorderLevel,
      weightGrams,
      material,
      fit,
      care,
      badge,
      hsnCode,
      gstRateBps,
    },
  };
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").slice(0, maxLength)
    : "";
}

function cleanList(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .map((item) => cleanText(item, 40))
        .filter(Boolean)
    : [];
}

function cleanInteger(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.trunc(value)
    : Number.NaN;
}

function isRange(value: number, minimum: number, maximum: number): boolean {
  return Number.isInteger(value) && value >= minimum && value <= maximum;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function uniqueCaseInsensitive(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
