import type { Filters, Product } from "../types/product";
import { PAGE_SIZE, VALID_RATINGS } from "../constants/catalog";

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

export function categoryLabel(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function uniqueBrands(products: Product[]) {
  return [
    ...new Set(
      products
        .map((p) => p.brand?.trim())
        .filter((brand): brand is string => Boolean(brand)),
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export function validatePrice(min: string, max: string): string {
  for (const value of [min, max]) {
    if (
      value.trim() &&
      (!Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      return "Enter valid, non-negative prices.";
    }
  }

  if (min.trim() && max.trim() && Number(min) > Number(max)) {
    return "Minimum price cannot exceed maximum price.";
  }

  return "";
}

export function filterProducts(
  products: Product[],
  filters: Filters,
): Product[] {
  if (validatePrice(filters.min, filters.max)) return [];

  const min = filters.min.trim() ? Number(filters.min) : 0;
  const max = filters.max.trim() ? Number(filters.max) : Infinity;
  const query = filters.query.trim().toLowerCase();

  return products.filter(
    (product) =>
      (!filters.category || product.category === filters.category) &&
      product.price >= min &&
      product.price <= max &&
      product.rating >= filters.minRating &&
      (!filters.brands.length ||
        filters.brands.includes(product.brand?.trim() ?? "")) &&
      (!query ||
        [
          product.title,
          product.description,
          product.brand,
          categoryLabel(product.category),
        ].some((value) => value?.toLowerCase().includes(query))),
  );
}

export function readFilters(params: URLSearchParams): Filters {
  const page = Number(params.get("page") || 1);
  const minRating = Number(params.get("rating") || 0);

  return {
    category: params.get("category") || "",
    brands: [...new Set(params.getAll("brand").filter(Boolean))],
    min: params.get("min") || "",
    max: params.get("max") || "",
    minRating: VALID_RATINGS.includes(minRating) ? minRating : 0,
    query: params.get("q") || "",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function writeFilters(filters: Filters) {
  const params = new URLSearchParams();

  if (filters.category) {
    params.set("category", filters.category);
  }

  filters.brands.forEach((brand) => params.append("brand", brand));

  if (filters.min) params.set("min", filters.min);
  if (filters.max) params.set("max", filters.max);

  if (filters.minRating > 0) {
    params.set("rating", String(filters.minRating));
  }

  if (filters.query) params.set("q", filters.query);
  if (filters.page > 1) params.set("page", String(filters.page));

  return params;
}

export function paginate<T>(
  items: T[],
  requestedPage: number,
  pageSize = PAGE_SIZE,
) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(totalPages, Math.max(1, requestedPage));

  return {
    page,
    totalPages,
    items: items.slice((page - 1) * pageSize, page * pageSize),
  };
}
