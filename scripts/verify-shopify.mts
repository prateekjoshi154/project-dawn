import {
  getShopifyCatalogPage,
  getShopifyConnectionSummary,
} from "../lib/shopify/catalog.server.ts";
import { mergeShopifyCatalog } from "../lib/storefront-catalog.server.ts";

const expectedProducts = new Map([
  ["cycle-at-dawn-tee", { title: "Cycle at Dawn Tee", pricePaise: 169900 }],
  ["metro-pulse-tee", { title: "Metro Pulse Tee", pricePaise: 179900 }],
  ["night-transit-tee", { title: "Night Transit Tee", pricePaise: 189900 }],
  ["skyline-anime-tee", { title: "Skyline Anime Tee", pricePaise: 189900 }],
  ["local-frequency-tee", { title: "Local Frequency Tee", pricePaise: 179900 }],
]);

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

  if (catalogue.products.nodes.length !== expectedProducts.size) {
    issues.push(
      `Expected ${expectedProducts.size} Headless products, received ${catalogue.products.nodes.length}.`,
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

    const prices = new Set(
      product.variants.nodes.map((variant) =>
        moneyToPaise(variant.price.amount),
      ),
    );
    if (prices.size !== 1 || !prices.has(expected.pricePaise)) {
      issues.push(
        `${expected.title} price does not match the approved launch price.`,
      );
    }
    if (
      product.variants.nodes.some(
        (variant) => variant.price.currencyCode !== "INR",
      )
    ) {
      issues.push(`${expected.title} has a non-INR variant price.`);
    }
    if (product.variants.nodes.length !== 6) {
      issues.push(`${expected.title} must have exactly six size variants.`);
    }
    if (product.images.nodes.length !== 5) {
      issues.push(`${expected.title} must have exactly five gallery images.`);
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
