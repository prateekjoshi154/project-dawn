"use client";

import { useMemo, useState } from "react";
import type { Product } from "../lib/catalog";
import ProductCard from "./ProductCard";

type PriceSort = "featured" | "asc" | "desc";

export default function ProductPriceGrid({
  products,
}: {
  products: Product[];
}) {
  const [sort, setSort] = useState<PriceSort>("featured");

  const visible = useMemo(() => {
    if (sort === "asc") {
      return [...products].sort((left, right) => left.pricePaise - right.pricePaise);
    }
    if (sort === "desc") {
      return [...products].sort((left, right) => right.pricePaise - left.pricePaise);
    }
    return products;
  }, [products, sort]);

  return (
    <>
      <div className="catalog-toolbar">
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
      <div className="product-grid">
        {visible.map((product, index) => (
          <ProductCard index={index} key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}
