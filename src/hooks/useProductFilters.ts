import { useSearchParams } from "react-router-dom";
import type { Filters } from "../types/product";
import { readFilters, writeFilters } from "../utils/products";
import { useMemo } from "react";

export function useProductFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);

  function updateFilters(patch: Partial<Filters>) {
    setParams(
      (current) =>
        writeFilters({
          ...readFilters(current),
          ...patch,
          page: patch.page ?? 1,
        }),
      { replace: true },
    );
  }

  function clearFilters() {
    setParams(new URLSearchParams(), { replace: true });
  }
  return { filters, updateFilters, clearFilters };
}
