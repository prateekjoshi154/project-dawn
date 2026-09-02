import { shopifyStorefrontRequest } from "./storefront.server.ts";

export type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

export type ShopifyImage = {
  altText: string | null;
  height: number | null;
  id: string | null;
  url: string;
  width: number | null;
};

export type ShopifyProductVariant = {
  availableForSale: boolean;
  compareAtPrice: ShopifyMoney | null;
  id: string;
  image: ShopifyImage | null;
  price: ShopifyMoney;
  quantityAvailable: number | null;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  title: string;
};

export type ShopifyCatalogProduct = {
  availableForSale: boolean;
  badge: { value: string } | null;
  care: { value: string } | null;
  cardImage: {
    reference: {
      id: string;
      image: ShopifyImage | null;
    } | null;
  } | null;
  description: string;
  descriptionHtml: string;
  detailLines: { value: string } | null;
  featuredImage: ShopifyImage | null;
  fit: { value: string } | null;
  handle: string;
  id: string;
  images: {
    nodes: ShopifyImage[];
  };
  options: Array<{
    name: string;
    optionValues: Array<{
      name: string;
      swatch: {
        color: string | null;
      } | null;
    }>;
  }>;
  material: { value: string } | null;
  productType: string;
  tags: string[];
  collections: {
    nodes: Array<{ id: string; handle: string; title: string }>;
  };
  seo: {
    description: string | null;
    title: string | null;
  };
  title: string;
  variants: {
    nodes: ShopifyProductVariant[];
  };
};

export type ShopifyCatalogPage = {
  products: {
    nodes: ShopifyCatalogProduct[];
    pageInfo: {
      endCursor: string | null;
      hasNextPage: boolean;
    };
  };
};

export type ShopifyConnectionSummary = {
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

export type ShopifyCollectionPage = {
  collection: {
    id: string;
    title: string;
    handle: string;
    description: string;
    seo: { title: string | null; description: string | null };
    products: { nodes: ShopifyCatalogProduct[] };
  } | null;
};

export type ShopifyProductDetail = {
  product: ShopifyCatalogProduct | null;
};

const CATALOG_PRODUCTS_QUERY = `#graphql
  query DawnCatalogProducts($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
      nodes {
        id
        handle
        title
        description
        descriptionHtml
        productType
        tags
        availableForSale
        badge: metafield(namespace: "custom", key: "badge") { value }
        material: metafield(namespace: "custom", key: "material") { value }
        fit: metafield(namespace: "custom", key: "fit") { value }
        care: metafield(namespace: "custom", key: "care") { value }
        detailLines: metafield(namespace: "custom", key: "detail_lines") { value }
        cardImage: metafield(namespace: "dawn", key: "card_image") {
          reference {
            ... on MediaImage {
              id
              image { id url altText width height }
            }
          }
        }
        featuredImage {
          id
          url
          altText
          width
          height
        }
        collections(first: 12) { nodes { id handle title } }
        images(first: 12) {
          nodes {
            id
            url
            altText
            width
            height
          }
        }
        options {
          name
          optionValues {
            name
            swatch { color }
          }
        }
        seo {
          title
          description
        }
        variants(first: 50) {
          nodes {
            id
            title
            availableForSale
            quantityAvailable
            selectedOptions {
              name
              value
            }
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              id
              url
              altText
              width
              height
            }
          }
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

const PRODUCT_DETAIL_QUERY = `#graphql
  query DawnProductDetail($handle: String!) {
    product(handle: $handle) {
      id
      handle
      title
      description
      descriptionHtml
      productType
      tags
      availableForSale
      badge: metafield(namespace: "custom", key: "badge") { value }
      material: metafield(namespace: "custom", key: "material") { value }
      fit: metafield(namespace: "custom", key: "fit") { value }
      care: metafield(namespace: "custom", key: "care") { value }
      detailLines: metafield(namespace: "custom", key: "detail_lines") { value }
      cardImage: metafield(namespace: "dawn", key: "card_image") {
        reference {
          ... on MediaImage {
            id
            image { id url altText width height }
          }
        }
      }
      featuredImage { id url altText width height }
      collections(first: 12) { nodes { id handle title } }
      images(first: 50) {
        nodes { id url altText width height }
      }
      options {
        name
        optionValues { name swatch { color } }
      }
      seo { title description }
      variants(first: 50) {
        nodes {
          id
          title
          availableForSale
          quantityAvailable
          selectedOptions { name value }
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          image { id url altText width height }
        }
      }
    }
  }
`;

const CONNECTION_SUMMARY_QUERY = `#graphql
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

const COLLECTION_QUERY = `#graphql
  query DawnCollection($handle: String!) {
    collection(handle: $handle) {
      id title handle description
      seo { title description }
      products(first: 100) {
        nodes {
          id handle title description descriptionHtml productType tags availableForSale
          badge: metafield(namespace: "custom", key: "badge") { value }
          material: metafield(namespace: "custom", key: "material") { value }
          fit: metafield(namespace: "custom", key: "fit") { value }
          care: metafield(namespace: "custom", key: "care") { value }
          detailLines: metafield(namespace: "custom", key: "detail_lines") { value }
          cardImage: metafield(namespace: "dawn", key: "card_image") {
            reference { ... on MediaImage { id image { id url altText width height } } }
          }
          featuredImage { id url altText width height }
          collections(first: 12) { nodes { id handle title } }
          images(first: 12) { nodes { id url altText width height } }
          options { name optionValues { name swatch { color } } }
          seo { title description }
          variants(first: 50) {
            nodes {
              id title availableForSale quantityAvailable
              selectedOptions { name value }
              price { amount currencyCode }
              compareAtPrice { amount currencyCode }
              image { id url altText width height }
            }
          }
        }
      }
    }
  }
`;

export function getShopifyCatalogPage(first = 24, after?: string) {
  return shopifyStorefrontRequest<
    ShopifyCatalogPage,
    { first: number; after: string | null }
  >(
    CATALOG_PRODUCTS_QUERY,
    {
      first,
      after: after ?? null,
    },
    {
      cache: "no-store",
    },
  );
}

export function getShopifyConnectionSummary() {
  return shopifyStorefrontRequest<ShopifyConnectionSummary>(
    CONNECTION_SUMMARY_QUERY,
    undefined,
    {
      cache: "no-store",
    },
  );
}

export function getShopifyProductDetail(handle: string) {
  return shopifyStorefrontRequest<ShopifyProductDetail, { handle: string }>(
    PRODUCT_DETAIL_QUERY,
    { handle },
    { cache: "no-store" },
  );
}

export function getShopifyCollection(handle: string) {
  return shopifyStorefrontRequest<ShopifyCollectionPage, { handle: string }>(
    COLLECTION_QUERY,
    { handle },
    { cache: "no-store" },
  );
}
