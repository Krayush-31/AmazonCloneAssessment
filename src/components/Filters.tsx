import { Search, Star, X } from "lucide-react";
import { useEffect, useState } from "react";

import type { Category, Filters as FilterValues } from "../types/product";

import { validatePrice } from "../utils/products";

import {
  categoryInput,
  filterControl,
  filterInput,
  fieldset,
  legend,
  mutedText,
  priceInput,
  primaryButton,
  searchBox,
  searchInput,
  textButton,
} from "../styles/ui";

import {
  CATEGORY_DISPLAY_LIMIT,
  BRAND_DISPLAY_LIMIT,
  RATING_OPTIONS,
} from "../constants/catalog";

interface Props {
  filters: FilterValues;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  retryCategories: () => void;
  brands: string[];
  productsLoading: boolean;
  onChange: (patch: Partial<FilterValues>) => void;
  onClear: () => void;
  onClose: () => void;
  onApply: () => void;
}

export default function Filters({
  filters,
  categories,
  categoriesLoading,
  categoriesError,
  retryCategories,
  brands,
  productsLoading,
  onChange,
  onClear,
  onClose,
  onApply,
}: Props) {
  const [categoryQuery, setCategoryQuery] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [minPrice, setMinPrice] = useState(filters.min);
  const [maxPrice, setMaxPrice] = useState(filters.max);

  useEffect(() => {
    setMinPrice(filters.min);
    setMaxPrice(filters.max);
  }, [filters.min, filters.max]);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(categoryQuery.trim().toLowerCase()),
  );

  const visibleCategories = showAllCategories
    ? filteredCategories
    : filteredCategories.slice(0, CATEGORY_DISPLAY_LIMIT);

  const visibleBrands = showAllBrands
    ? brands
    : brands.slice(0, BRAND_DISPLAY_LIMIT);

  const priceError = validatePrice(minPrice, maxPrice);

  const active = Boolean(
    filters.category ||
    filters.brands.length ||
    filters.min ||
    filters.max ||
    filters.minRating ||
    filters.query ||
    minPrice ||
    maxPrice,
  );

  const handleClearFilters = () => {
    setCategoryQuery("");
    setMinPrice("");
    setMaxPrice("");
    onClear();
  };

  return (
    <aside
      className="sidebar min-w-0 border-b border-line bg-sidebar p-[18px] min-[761px]:border-r min-[761px]:border-b-0 min-[761px]:px-5 min-[761px]:py-[22px] min-[761px]:[contain:size] min-[761px]:self-stretch min-[761px]:min-h-[calc(100dvh-48px)] min-[761px]:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Product filters"
    >
      <div className="mb-[13px] flex items-center justify-between min-[761px]:hidden">
        <strong>Filters</strong>

        <button
          type="button"
          className="grid place-items-center rounded p-1 text-slate-600"
          onClick={onClose}
          aria-label="Close filters"
        >
          <X size={21} />
        </button>
      </div>

      <div className={`${searchBox} mb-6 h-[35px] px-2.5 [&_svg]:shrink-0`}>
        <Search size={16} aria-hidden="true" />

        <input
          className={searchInput}
          aria-label="Search categories"
          placeholder="Search..."
          value={categoryQuery}
          onChange={(event) => {
            setCategoryQuery(event.target.value);
            setShowAllCategories(false);
          }}
        />
      </div>

      <fieldset className={fieldset}>
        <legend className={legend}>Categories</legend>

        {categoriesLoading ? (
          <p className={mutedText}>Loading categories...</p>
        ) : categoriesError ? (
          <div
            className="my-1 text-xs leading-normal text-[#a72b2b]"
            role="alert"
          >
            {categoriesError}

            <button
              className={textButton}
              type="button"
              onClick={retryCategories}
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-[9px]">
            <label className={filterControl}>
              <input
                type="radio"
                className={categoryInput}
                name="category"
                checked={!filters.category}
                onChange={() => onChange({ category: "" })}
              />
              All categories
            </label>

            {visibleCategories.map(({ slug, name }) => (
              <label key={slug} className={filterControl}>
                <input
                  type="radio"
                  className={categoryInput}
                  name="category"
                  checked={filters.category === slug}
                  onChange={() => onChange({ category: slug })}
                />
                {name}
              </label>
            ))}

            {!visibleCategories.length && (
              <p className={mutedText}>No matching categories.</p>
            )}

            {filteredCategories.length > CATEGORY_DISPLAY_LIMIT && (
              <button
                className={textButton}
                type="button"
                onClick={() => setShowAllCategories(!showAllCategories)}
              >
                {showAllCategories ? "Show less" : "Show all categories"}
              </button>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className={fieldset}>
        <legend className={legend}>Price Range</legend>

        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (priceError) return;

            onChange({
              min: minPrice,
              max: maxPrice,
            });

            onApply();
          }}
        >
          <div className="flex gap-[7px]">
            <input
              type="number"
              className={priceInput}
              aria-label="Minimum price"
              aria-invalid={Boolean(priceError)}
              placeholder="Min"
              min="0"
              step="any"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />

            <input
              type="number"
              className={priceInput}
              aria-label="Maximum price"
              aria-invalid={Boolean(priceError)}
              placeholder="Max"
              min="0"
              step="any"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>

          {priceError && (
            <p
              className="my-1 text-xs leading-normal text-[#a72b2b]"
              role="alert"
            >
              {priceError}
            </p>
          )}

          <button
            className={`${primaryButton} mt-2 w-full`}
            type="submit"
            disabled={Boolean(priceError)}
          >
            Apply
          </button>
        </form>
      </fieldset>

      <fieldset className={fieldset}>
        <legend className={legend}>Brands</legend>

        {productsLoading ? (
          <p className={mutedText}>Loading brands...</p>
        ) : (
          <div className="flex flex-col gap-[9px]">
            {visibleBrands.map((brand) => (
              <label className={filterControl} key={brand}>
                <input
                  type="checkbox"
                  className={filterInput}
                  checked={filters.brands.includes(brand)}
                  onChange={(event) =>
                    onChange({
                      brands: event.target.checked
                        ? [...filters.brands, brand]
                        : filters.brands.filter((value) => value !== brand),
                    })
                  }
                />
                {brand}
              </label>
            ))}

            {!brands.length && (
              <p className={mutedText}>No brands available.</p>
            )}

            {brands.length > BRAND_DISPLAY_LIMIT && (
              <button
                type="button"
                className={textButton}
                onClick={() => setShowAllBrands(!showAllBrands)}
              >
                {showAllBrands ? "Show less" : "Show all brands"}
              </button>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className={fieldset}>
        <legend className={legend}>Customer Reviews</legend>
        <div className="flex flex-col gap-[9px]">
          <label className={filterControl}>
            <input
              type="radio"
              name="rating"
              className={categoryInput}
              checked={filters.minRating === 0}
              onChange={() => onChange({ minRating: 0 })}
            />
            All ratings
          </label>
          {RATING_OPTIONS.map((rating) => (
            <label key={rating} className={filterControl}>
              <input
                type="radio"
                name="rating"
                className={categoryInput}
                aria-label={`${rating} stars and up`}
                checked={filters.minRating === rating}
                onChange={() => onChange({ minRating: rating })}
              />
              <span
                className="inline-flex items-center gap-0.5"
                aria-hidden="true"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    fill={star <= rating ? "#f4b522" : "none"}
                    stroke={star <= rating ? "#f4b522" : "#9ca3af"}
                  />
                ))}
              </span>
              <span className="whitespace-nowrap text-xs">&amp; Up</span>
            </label>
          ))}
        </div>
      </fieldset>

      {active && (
        <button
          className="w-full rounded border border-[#ccd3db] bg-white p-2 text-[13px] text-[#376285] hover:border-brand-blue"
          type="button"
          onClick={handleClearFilters}
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}
