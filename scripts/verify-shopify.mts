import {
  getShopifyCatalogPage,
  getShopifyConnectionSummary,
} from "../lib/shopify/catalog.server.ts";
import { mergeShopifyCatalog } from "../lib/storefront-catalog.server.ts";

try {
  const [connection, catalogue] = await Promise.all([
    getShopifyConnectionSummary(),
    getShopifyCatalogPage(),
  ]);
  const storefrontProducts = mergeShopifyCatalog(catalogue.products.nodes);
  const shopifyBackedProducts = storefrontProducts.filter(
    (product) => product.shopify,
  );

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
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(
    error instanceof Error
      ? `Shopify verification failed: ${error.message}`
      : "Shopify verification failed.",
  );
  process.exitCode = 1;
}
