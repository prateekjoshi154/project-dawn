"use client";

import { useMemo, useState } from "react";
import type { Product } from "../lib/catalog";
import ProductCard from "./ProductCard";

const priceFilters = [
  { id: "all", label: "All" },
  { id: "under-1800", label: "Under ₹1,800" },
  { id: "from-1800", label: "₹1,800+" },
] as const;

type PriceFilterId = (typeof priceFilters)[number]["id"];
type PriceSort = "featured" | "asc" | "desc";

export default function ProductPriceGrid({
  products,
}: {
  products: Product[];
}) {
  const [price, setPrice] = useState<PriceFilterId>("all");
  const [sort, setSort] = useState<PriceSort>("featured");

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      if (price === "under-1800") return product.pricePaise < 180000;
      if (price === "from-1800") return product.pricePaise >= 180000;
      return true;
    });
    if (sort === "asc") {
      return [...filtered].sort((left, right) => left.pricePaise - right.pricePaise);
    }
    if (sort === "desc") {
      return [...filtered].sort((left, right) => right.pricePaise - left.pricePaise);
    }
    return filtered;
  }, [price, products, sort]);

  return (
    <>
      <div className="catalog-toolbar">
        <div className="price-filters" role="group" aria-label="Filter by price">
          <span>Price</span>
          {priceFilters.map((option) => (
            <button
              className={price === option.id ? "is-active" : ""}
              key={option.id}
              onClick={() => setPrice(option.id)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="price-sort">
          Sort
          <select
            aria-label="Sort by price"
            onChange={(event) => setSort(event.target.value as PriceSort)}
            value={sort}
          >
            <option value="featured">Featured</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
          </select>
        </label>
      </div>
      {visible.length ? (
        <div className="product-grid">
          {visible.map((product, index) => (
            <ProductCard index={index} key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="catalog-filter-empty">No pieces in this price range.</p>
      )}
    </>
  );
}
