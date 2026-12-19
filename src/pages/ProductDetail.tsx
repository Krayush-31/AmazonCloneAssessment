import {
  detailColumns,
  mutedText,
  outlineButton,
  pageShell,
} from "../styles/ui";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import ProductImage from "../components/ProductImage";
import Rating from "../components/Rating";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import { DetailSkeleton, ErrorMessage } from "../components/Status";
import { useProduct } from "../hooks/useProducts";
import { categoryLabel, formatPrice } from "../utils/products";
import type { Product } from "../types/product";

function ProductDetails({ product }: { product: Product }) {
  const [imageIndex, setImageIndex] = useState(0);

  const images = product.images?.length ? product.images : [product.thumbnail];

  return (
    <div className={detailColumns}>
      <section
        className="flex flex-col items-center justify-start border-b border-line pb-[15px] min-[761px]:border-r min-[761px]:border-b-0 min-[761px]:pt-2 min-[761px]:pr-5 min-[761px]:pb-[18px]"
        aria-label="Product images"
      >
        <div className="detail-image relative grid h-[290px] w-full place-items-center min-[761px]:h-[310px] min-[901px]:h-[390px]">
          <ProductImage
            key={imageIndex}
            src={images[imageIndex]}
            alt={`${product.title} — image ${imageIndex + 1}`}
            eager
          />
        </div>

        {images.length > 1 && (
          <Pagination
            label="Image pagination"
            page={imageIndex + 1}
            totalPages={images.length}
            onChange={(page) => setImageIndex(page - 1)}
          />
        )}
      </section>

      <section className="py-1.5 [&_h2]:mb-2.5 [&_h2]:text-lg [&_h2]:font-bold [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-[#515865]">
        <h1 className="mb-[11px] text-[23px] font-bold leading-tight min-[761px]:text-[26px]">
          {product.title}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <strong className="text-[25px]">{formatPrice(product.price)}</strong>

          <Rating rating={product.rating} />
        </div>

        <dl className="mt-5 mb-[18px] border-b border-line pb-5 text-sm [&_div]:mt-2 [&_div]:flex [&_div]:items-baseline [&_div]:gap-1.5 [&_dt]:font-semibold [&_dd]:text-[#4d5561]">
          <div>
            <dt>Brand:</dt>
            <dd>{product.brand || "Not specified"}</dd>
          </div>

          <div>
            <dt>Category:</dt>
            <dd>{categoryLabel(product.category)}</dd>
          </div>
        </dl>

        <section className="mb-[27px]">
          <h2>Description</h2>
          <p>{product.description}</p>
        </section>

        <section className="divide-y-0">
          <h2>Reviews</h2>

          {product.reviews?.length ? (
            product.reviews.map((review, i) => (
              <article
                className="pt-2.5 pb-3 [&+article]:border-t [&+article]:border-[#eceef0]"
                key={`${review.reviewerName}-${i}`}
              >
                <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  <strong>{review.reviewerName}</strong>

                  <Rating rating={review.rating} />
                </div>

                <p>{review.comment}</p>
              </article>
            ))
          ) : (
            <p className={mutedText}>No reviews yet.</p>
          )}
        </section>
      </section>
    </div>
  );
}

export default function ProductDetail() {
  const { id = "" } = useParams();

  const location = useLocation();
  const navigate = useNavigate();

  const product = useProduct(id);

  const listingSearch =
    typeof location.state?.listingSearch === "string"
      ? location.state.listingSearch
      : "";

  const backTo = "/" + listingSearch;

  const [search, setSearch] = useState("");

  function handleSearch(value: string) {
    setSearch(value);
  }

  return (
    <>
      {/* Full-screen overlay loader */}
      <Loader show={product.loading} ariaLabel="Loading product details" />

      <div className={pageShell} inert={product.loading}>
        {/* Header */}
        <Header
          query={search}
          onSearch={handleSearch}
          onMenu={() => navigate(backTo)}
          menuLabel="Return to catalog"
          onSubmitSearch={() =>
            navigate(`/?q=${encodeURIComponent(search.trim())}`)
          }
        />

        <main className="flex-1 p-[18px] min-[761px]:px-7 min-[761px]:pt-6 min-[761px]:pb-[30px]">
          {/* Back navigation */}
          <div className="mb-3 flex justify-between gap-2.5">
            <Link className={outlineButton} to={backTo} replace>
              <ArrowLeft size={16} /> Back
            </Link>

            {search.trim() && (
              <Link
                className={outlineButton}
                to={`/?q=${encodeURIComponent(search.trim())}`}
              >
                Search catalog
              </Link>
            )}
          </div>

          {/* Loading, error and success states */}
          {product.loading ? (
            <DetailSkeleton />
          ) : product.error ? (
            <ErrorMessage message={product.error} onRetry={product.retry} />
          ) : product.data ? (
            <ProductDetails key={product.data.id} product={product.data} />
          ) : null}
        </main>
      </div>
    </>
  );
}
