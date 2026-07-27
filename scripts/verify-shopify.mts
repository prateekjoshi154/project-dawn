import { shopifyStorefrontRequest } from "../lib/shopify/storefront.server.ts";

type ConnectionSummary = {
  products: {
    nodes: Array<{
      handle: string;
      id: string;
      title: string;
    }>;
  };
  shop: {
    name: string;
    primaryDomain: {
      host: string;
    };
  };
};

const connectionSummaryQuery = `#graphql
  query DawnShopifyConnectionSummary {
    shop {
      name
      primaryDomain {
        host
      }
    }
    products(first: 1) {
      nodes {
        id
        handle
        title
      }
    }
  }
`;

try {
  const result = await shopifyStorefrontRequest<ConnectionSummary>(
    connectionSummaryQuery,
    undefined,
    { cache: "no-store" },
  );

  console.log(
    JSON.stringify(
      {
        connected: true,
        shop: result.shop.name,
        primaryDomain: result.shop.primaryDomain.host,
        productsReturned: result.products.nodes.length,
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
