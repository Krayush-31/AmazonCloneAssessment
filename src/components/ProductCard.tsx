import { cardBase, cardContent } from "../styles/ui";
import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { formatPrice } from "../utils/products";
import ProductImage from "./ProductImage";
import Rating from "./Rating";

export default function ProductCard({
  product,
  listingSearch,
}: {
  product: Product;
  listingSearch: string;
}) {
  return (
    <Link
      className={`${cardBase} motion-safe:transition-all motion-safe:duration-200 hover:border-[#b8cde2] hover:shadow-md motion-safe:hover:-translate-y-0.5`}
      to={`/product/${product.id}`}
      state={{ listingSearch }}
      aria-label={`View ${product.title}`}
    >
      <div className="product-image relative grid aspect-[1.28] min-h-[100px] place-items-center overflow-hidden border-b border-[#f0f0f0] bg-white">
        <ProductImage
          src={product.thumbnail || product.images[0]}
          alt={product.title}
        />
      </div>
      <div className={cardContent}>
        <h2
          className="line-clamp-2 min-h-[38px] text-[14px] font-semibold leading-[1.35] max-[370px]:text-[13px]"
          title={product.title}
        >
          {product.title}
        </h2>
        <div className="mt-auto flex flex-wrap items-center gap-x-[7px] gap-y-[5px]">
          <strong className="text-[15px] whitespace-nowrap">
            {formatPrice(product.price)}
          </strong>
          <Rating rating={product.rating} />
        </div>
      </div>
    </Link>
  );
}
