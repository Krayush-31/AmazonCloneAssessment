import { outlineButton, pageShell } from "../styles/ui";
import { Filter, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import ActiveFilters from "../components/ActiveFilters";
import Header from "../components/Header";
import Filters from "../components/Filters";
import ProductGrid from "../components/ProductGrid";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import { EmptyState, ErrorMessage } from "../components/Status";
import { useProducts, useCategories } from "../hooks/useProducts";
import { useProductFilters } from "../hooks/useProductFilters";
import { useDebounce } from "../hooks/useDebounce";
import { SEARCH_DEBOUNCE_DELAY } from "../constants/catalog";

import {
  categoryLabel,
  filterProducts,
  paginate,
  uniqueBrands,
  validatePrice,
} from "../utils/products";

export default function ProductListing() {
  const location = useLocation();

  const { filters, updateFilters, clearFilters } = useProductFilters();

  const products = useProducts(filters.category);
  const categories = useCategories();

  const [searchQuery, setSearchQuery] = useState(filters.query);

  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth > 760,
  );

  const resultsRef = useRef<HTMLElement>(null);

  const { debounce: debouncedSearch, cancel: cancelSearch } = useDebounce(
    (query: string) => {
      updateFilters({ query });
    },
    SEARCH_DEBOUNCE_DELAY,
  );

  useEffect(() => {
    cancelSearch();
    setSearchQuery(filters.query);
  }, [filters.query, cancelSearch]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      cancelSearch();
      updateFilters({ query: "" });
      return;
    }

    debouncedSearch(query.trim());
  };

  const handleSubmitSearch = () => {
    cancelSearch();
    updateFilters({ query: searchQuery.trim() });
  };

  const handleClearFilters = () => {
    cancelSearch();
    setSearchQuery("");
    clearFilters();
  };

  const handleFilterChange = (patch: Parameters<typeof updateFilters>[0]) => {
    if (patch.query !== undefined) {
      cancelSearch();
      setSearchQuery(patch.query);
    }

    updateFilters(patch);
  };

  const brands = useMemo(
    () => [
      ...new Set([...filters.brands, ...uniqueBrands(products.data ?? [])]),
    ],
    [products.data, filters.brands],
  );

  const filtered = useMemo(
    () => filterProducts(products.data ?? [], filters),
    [products.data, filters],
  );

  const pagination = paginate(filtered, filters.page);

  const priceError = validatePrice(filters.min, filters.max);

  const apply = () => {
    if (window.innerWidth <= 760) {
      setSidebarOpen(false);
    }

    resultsRef.current?.focus();
  };

  return (
    <div className={pageShell}>
      <Header
        query={searchQuery}
        onSearch={handleSearch}
        onSubmitSearch={handleSubmitSearch}
        onMenu={() => setSidebarOpen((open) => !open)}
        menuExpanded={sidebarOpen}
      />

      <div
        className={`listing-layout grid content-start items-start grid-cols-[minmax(0,1fr)] ${
          sidebarOpen
            ? "min-[761px]:grid-cols-[200px_minmax(0,1fr)] min-[901px]:grid-cols-[225px_minmax(0,1fr)] min-[1220px]:grid-cols-[266px_minmax(0,1fr)]"
            : ""
        }`}
      >
        {sidebarOpen && (
          <Filters
            filters={filters}
            categories={categories.data ?? []}
            categoriesLoading={categories.loading}
            categoriesError={categories.error}
            retryCategories={categories.retry}
            brands={brands}
            productsLoading={products.loading}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            onClose={() => setSidebarOpen(false)}
            onApply={apply}
          />
        )}

        <main
          className="listing-main min-w-0 self-start px-[14px] pt-[18px] pb-2 outline-none min-[761px]:px-5 min-[761px]:pt-5 min-[1220px]:px-6 min-[1220px]:pt-6"
          ref={resultsRef}
          tabIndex={-1}
        >
          <div className="mb-[19px] flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Search
                aria-hidden="true"
                size={21}
                className="hidden shrink-0 text-[#535a64] min-[761px]:block"
              />

              <h1 className="text-[17px] font-bold min-[761px]:text-xl">
                {filters.category
                  ? categoryLabel(filters.category)
                  : "Products"}
              </h1>
            </div>

            {!products.loading && !products.error && (
              <span
                className="ml-auto whitespace-nowrap text-[11px] text-muted min-[761px]:text-[13px]"
                role="status"
              >
                {filtered.length}{" "}
                {filtered.length === 1 ? "product" : "products"}
              </span>
            )}

            <button
              className={`${outlineButton} ${
                sidebarOpen ? "min-[761px]:hidden" : ""
              }`}
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Filter size={17} /> Filters
            </button>
          </div>

          <ActiveFilters
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />

          {products.loading ? (
            <Loader
              show={products.loading}
              className="min-h-[400px]"
              ariaLabel="Loading products"
            />
          ) : products.error ? (
            <ErrorMessage message={products.error} onRetry={products.retry} />
          ) : filtered.length === 0 ? (
            <EmptyState
              message={
                priceError || "Try changing your filters or search term."
              }
              onClear={handleClearFilters}
            />
          ) : (
            <>
              <ProductGrid
                products={pagination.items}
                listingSearch={location.search}
              />

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(page) => {
                  updateFilters({ page });

                  resultsRef.current?.scrollIntoView({
                    block: "start",
                    behavior: "smooth",
                  });
                }}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
