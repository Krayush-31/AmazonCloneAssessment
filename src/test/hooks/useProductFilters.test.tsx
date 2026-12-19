import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { useProductFilters } from "../../hooks/useProductFilters";
import { readFilters, writeFilters } from "../../utils/products";

const defaults = readFilters(new URLSearchParams());
function setup(initial = defaults) {
  const search = writeFilters(initial).toString();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter
      initialEntries={["/previous", `/?${search}`]}
      initialIndex={1}
    >
      {children}
    </MemoryRouter>
  );
  return renderHook(
    () => ({
      ...useProductFilters(),
      location: useLocation(),
      navigate: useNavigate(),
    }),
    { wrapper },
  );
}

describe("useProductFilters", () => {
  it("reads default filters", () => {
    const { result } = setup();
    expect(result.current.filters).toEqual(defaults);
    expect(result.current.filters.page).toBe(1);
  });
  it("restores filters from the URL", () => {
    const initial = {
      ...defaults,
      category: "smartphones",
      brands: ["Apple"],
      min: "100",
      max: "500",
      minRating: 4,
      query: "phone",
      page: 2,
    };
    const { result } = setup(initial);
    expect(result.current.filters).toEqual(initial);
  });
  it("merges changes and resets pagination", () => {
    const { result } = setup({ ...defaults, category: "smartphones", page: 3 });
    act(() => result.current.updateFilters({ brands: ["Apple"] }));
    expect(result.current.filters).toMatchObject({
      category: "smartphones",
      brands: ["Apple"],
      page: 1,
    });
    expect(
      readFilters(new URLSearchParams(result.current.location.search)),
    ).toEqual(result.current.filters);
  });
  it.each([
    { query: "phone" },
    { min: "100", max: "500" },
    { minRating: 4 },
    { category: "furniture" },
  ])("resets page for filter patch %#", (patch) => {
    const { result } = setup({ ...defaults, page: 3 });
    act(() => result.current.updateFilters(patch));
    expect(result.current.filters).toMatchObject({ ...patch, page: 1 });
  });
  it("preserves filters during pagination", () => {
    const { result } = setup({
      ...defaults,
      query: "phone",
      brands: ["Apple"],
    });
    act(() => result.current.updateFilters({ page: 2 }));
    expect(result.current.filters).toMatchObject({
      query: "phone",
      brands: ["Apple"],
      page: 2,
    });
  });
  it("clears all filters and URL parameters", () => {
    const { result } = setup({
      ...defaults,
      query: "phone",
      page: 2,
      minRating: 4,
    });
    act(() => result.current.clearFilters());
    expect(result.current.filters).toEqual(defaults);
    expect(result.current.location.search).toBe("");
  });
  it("replaces history rather than adding an entry", () => {
    const { result } = setup();
    act(() => result.current.updateFilters({ query: "Apple" }));
    act(() => result.current.navigate(-1));
    expect(result.current.location.pathname).toBe("/previous");
  });
  it("updates when navigating to another URL", () => {
    const { result } = setup();
    const search = writeFilters({ ...defaults, query: "Samsung" }).toString();
    act(() => result.current.navigate(`/?${search}`));
    expect(result.current.filters.query).toBe("Samsung");
  });
  it("memoizes filters when URL parameters do not change", () => {
    const { result, rerender } = setup();
    const initial = result.current.filters;
    rerender();
    expect(result.current.filters).toBe(initial);
  });
});
