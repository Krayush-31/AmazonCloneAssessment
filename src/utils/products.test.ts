import { describe, expect, it } from "vitest";
import {
  filterProducts,
  paginate,
  readFilters,
  uniqueBrands,
  validatePrice,
  writeFilters,
} from "./products";
import { products } from "../test/fixtures";

const defaults = readFilters(new URLSearchParams());

describe("catalog filtering", () => {
  it("combines category, brand, price and search", () => {
    expect(
      filterProducts(products, {
        ...defaults,
        category: "smartphones",
        brands: ["Apple"],
        min: "300",
        max: "500",
        query: "PHONE",
      }).map((p) => p.id),
    ).toEqual([1]);
  });
  it("supports multiple brands with OR inside the brand filter", () => {
    expect(
      filterProducts(products, {
        ...defaults,
        brands: ["Apple", "Samsung"],
        max: "500",
      }).map((p) => p.id),
    ).toEqual([1, 2]);
  });
  it("does not remove unbranded products when no brand filter is selected", () => {
    expect(filterProducts(products, defaults)).toHaveLength(4);
    expect(uniqueBrands(products)).toEqual(["Apple", "Samsung"]);
  });
  it("rejects negative or reversed prices and handles zero", () => {
    expect(validatePrice("-1", "")).not.toBe("");
    expect(validatePrice("600", "400")).not.toBe("");
    expect(
      filterProducts(products, { ...defaults, min: "600", max: "400" }),
    ).toEqual([]);
    expect(filterProducts(products, { ...defaults, max: "0" })).toEqual([]);
  });
  it("round-trips filter state in URLs", () => {
    const state = {
      ...defaults,
      category: "smartphones",
      brands: ["Apple", "Samsung"],
      page: 2,
      query: "phone & case",
      min: "0",
    };
    expect(readFilters(writeFilters(state))).toEqual(state);
    expect(readFilters(new URLSearchParams("page=-2")).page).toBe(1);
  });
  it("paginates filtered items and clamps invalid pages", () => {
    expect(paginate(products, 2, 2).items.map((p) => p.id)).toEqual([3, 4]);
    expect(paginate(products, 9, 2).page).toBe(2);
    expect(paginate([], 4).page).toBe(1);
  });
});
