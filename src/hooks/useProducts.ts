import { useCallback } from "react";
import {
  getCategories,
  getProduct,
  getProducts,
} from "../services/productService";
import { useAsync } from "./useAsync";

export function useProducts(category: string) {
  const load = useCallback(
    (signal: AbortSignal) => getProducts(category, signal),
    [category],
  );
  return useAsync(load, category);
}

export function useCategories() {
  return useAsync(getCategories, "categories");
}

export function useProduct(id: string) {
  const load = useCallback(
    (signal: AbortSignal) => getProduct(id, signal),
    [id],
  );
  return useAsync(load, id);
}
