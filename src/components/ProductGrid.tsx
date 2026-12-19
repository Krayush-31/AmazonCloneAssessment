import { productGrid } from "../styles/ui";
import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  listingSearch,
}: {
  products: Product[];
  listingSearch: string;
}) {
  return (
    <div className={productGrid}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          listingSearch={listingSearch}
        />
      ))}
    </div>
  );
}
