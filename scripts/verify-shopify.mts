import {
  getShopifyCatalogPage,
  getShopifyConnectionSummary,
} from "../lib/shopify/catalog.server.ts";
import { mergeShopifyCatalog } from "../lib/storefront-catalog.server.ts";

const expectedProducts = new Map([
  ["cycle-at-dawn-tee", { title: "Cycle at Dawn Tee" }],
  ["metro-pulse-tee", { title: "Metro Pulse Tee" }],
  ["night-transit-tee", { title: "Night Transit Tee" }],
  ["skyline-anime-tee", { title: "Skyline Anime Tee" }],
  ["local-frequency-tee", { title: "Local Frequency Tee" }],
]);
const expectedTShirtSizes = ["XS", "S", "M", "L", "XL", "XXL"];

function moneyToPaise(amount: string) {
  const rupees = Number(amount);
  return Number.isFinite(rupees) ? Math.round(rupees * 100) : null;
}

try {
  const [connection, catalogue] = await Promise.all([
    getShopifyConnectionSummary(),
    getShopifyCatalogPage(),
  ]);
  const storefrontProducts = mergeShopifyCatalog(catalogue.products.nodes);
  const shopifyBackedProducts = storefrontProducts.filter(
    (product) => product.shopify,
  );
  const issues: string[] = [];

  if (catalogue.products.nodes.length < expectedProducts.size) {
    issues.push(
      `Expected at least ${expectedProducts.size} Headless products, received ${catalogue.products.nodes.length}.`,
    );
  }

  for (const [handle, expected] of expectedProducts) {
    const product = catalogue.products.nodes.find(
      (candidate) => candidate.handle === handle,
    );
    if (!product) {
      issues.push(`Missing Headless product: ${expected.title}.`);
      continue;
    }

    const prices = product.variants.nodes.map((variant) =>
      moneyToPaise(variant.price.amount),
    );
    if (prices.some((price) => price === null || price <= 0)) {
      issues.push(`${expected.title} has a missing or invalid variant price.`);
    }
    if (
      product.variants.nodes.some(
        (variant) => variant.price.currencyCode !== "INR",
      )
    ) {
      issues.push(`${expected.title} has a non-INR variant price.`);
    }
    const sizeOption = product.options.find((option) => option.name.toLowerCase() === "size");
    const colorOption = product.options.find((option) => option.name.toLowerCase() === "color");
    const sizeValues = new Set(sizeOption?.optionValues.map((value) => value.name) ?? []);
    const colorValues = new Set(colorOption?.optionValues.map((value) => value.name) ?? []);
    if (
      sizeValues.size !== expectedTShirtSizes.length ||
      expectedTShirtSizes.some((size) => !sizeValues.has(size))
    ) {
      issues.push(`${expected.title} must retain the approved six-size run.`);
    }
    if (colorValues.size === 0) {
      issues.push(`${expected.title} must have at least one Shopify Color value.`);
    }
    const expectedVariantCount = sizeValues.size * colorValues.size;
    const variantCombinations = new Set(
      product.variants.nodes.map((variant) => {
        const size = variant.selectedOptions.find((option) => option.name.toLowerCase() === "size")?.value ?? "";
        const color = variant.selectedOptions.find((option) => option.name.toLowerCase() === "color")?.value ?? "";
        return `${color}\u0000${size}`;
      }),
    );
    if (
      product.variants.nodes.length !== expectedVariantCount ||
      variantCombinations.size !== expectedVariantCount
    ) {
      issues.push(`${expected.title} must have one unique variant for every Color × Size combination.`);
    }
    if (product.images.nodes.length < 1) {
      issues.push(`${expected.title} must have at least one gallery image.`);
    }
    if (product.availableForSale) {
      issues.push(
        `${expected.title} must remain unavailable during the zero-stock preview.`,
      );
    }
  }

  console.log(
    JSON.stringify(
      {
        connected: true,
        shop: connection.shop.name,
        primaryDomain: connection.shop.primaryDomain.host,
        productsReturned: catalogue.products.nodes.length,
        products: catalogue.products.nodes.map((product) => ({
          handle: product.handle,
          title: product.title,
          variants: product.variants.nodes.length,
          colors: product.options.find((option) => option.name.toLowerCase() === "color")?.optionValues.map((value) => value.name) ?? [],
          images: product.images.nodes.length,
          availableForSale: product.availableForSale,
        })),
        mappedStorefront: {
          totalProducts: storefrontProducts.length,
          shopifyBackedProducts: shopifyBackedProducts.map((product) => ({
            slug: product.slug,
            title: product.name,
            pricePaise: product.pricePaise,
            sizes: product.sizes,
            colors: product.colors,
            colorGalleryImages: Object.fromEntries(
              Object.entries(product.colorGalleries).map(([color, images]) => [color, images.length]),
            ),
            distinctColorPrimaryImages: new Set(
              Object.values(product.colorGalleries).map((images) => images[0]?.src).filter(Boolean),
            ).size,
            galleryImages: product.gallery.length,
            availableForSale: product.shopify?.availableForSale ?? false,
          })),
        },
        catalogueGate: {
          passed: issues.length === 0,
          issues,
        },
      },
      null,
      2,
    ),
  );
  if (issues.length > 0) {
    process.exitCode = 1;
  }
} catch (error) {
  console.error(
    error instanceof Error
      ? `Shopify verification failed: ${error.message}`
      : "Shopify verification failed.",
  );
  process.exitCode = 1;
}
