import type { Category, Product, ProductResponse } from "../types/product";
import { categoryLabel } from "../utils/products";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "https://dummyjson.com"
).replace(/\/$/, "");

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  if (!response.ok) {
    const message =
      response.status === 404
        ? "The requested item was not found."
        : "Unable to load data. Please try again.";
    throw new Error(message);
  }
  return (await response.json()) as T;
}

// Fetch the full category or catalogue so filters operate on every product, not one API page.
export async function getProducts(
  category = "",
  signal?: AbortSignal,
): Promise<Product[]> {
  const path = category
    ? `/products/category/${encodeURIComponent(category)}?limit=0`
    : "/products?limit=0";
  const data = await request<ProductResponse>(path, signal);
  return data.products;
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const categories = await request<Array<Category | string>>(
    "/products/categories",
    signal,
  );
  // Support both modern category objects and older slug-only responses.
  return categories.map((item) =>
    typeof item === "string" ? { slug: item, name: categoryLabel(item) } : item,
  );
}

export function getProduct(id: string, signal?: AbortSignal): Promise<Product> {
  return request<Product>(`/products/${encodeURIComponent(id)}`, signal);
}
