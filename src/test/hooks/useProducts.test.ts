import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  useCategories,
  useProduct,
  useProducts,
} from "../../hooks/useProducts";
import {
  getCategories,
  getProduct,
  getProducts,
} from "../../services/productService";

vi.mock("../../services/productService", () => ({
  getCategories: vi.fn(),
  getProduct: vi.fn(),
  getProducts: vi.fn(),
}));
const products = vi.mocked(getProducts);
const categories = vi.mocked(getCategories);
const product = vi.mocked(getProduct);

// Minimal service fixtures; the hooks pass data through without inspecting fields.
const productData = {
  id: 1,
  title: "Apple iPhone",
  price: 499,
  rating: 4.5,
  brand: "Apple",
  category: "smartphones",
  description: "Phone",
  thumbnail: "phone.jpg",
  images: ["phone.jpg"],
} as Awaited<ReturnType<typeof getProduct>>;
const productList = [productData] as Awaited<ReturnType<typeof getProducts>>;
const categoryList = [
  {
    slug: "smartphones",
    name: "Smartphones",
    url: "https://dummyjson.com/products/category/smartphones",
  },
] as Awaited<ReturnType<typeof getCategories>>;

describe("product hooks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    products.mockResolvedValue(productList);
    categories.mockResolvedValue(categoryList);
    product.mockResolvedValue(productData);
  });
  it("loads all products with an empty category", async () => {
    const { result } = renderHook(() => useProducts(""));
    await waitFor(() => expect(result.current.data).toEqual(productList));
    expect(products).toHaveBeenCalledWith("", expect.any(AbortSignal));
    expect(result.current).toMatchObject({ loading: false, error: null });
  });
  it("reloads on category change and aborts the old request", async () => {
    const { result, rerender } = renderHook(
      ({ category }) => useProducts(category),
      { initialProps: { category: "smartphones" } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender({ category: "furniture" });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(products).toHaveBeenLastCalledWith(
      "furniture",
      expect.any(AbortSignal),
    );
    expect(products.mock.calls[0][1]?.aborted).toBe(true);
    expect(products).toHaveBeenCalledTimes(2);
  });
  it("does not refetch for an unchanged category", async () => {
    const { result, rerender } = renderHook(() => useProducts("smartphones"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender();
    expect(products).toHaveBeenCalledTimes(1);
  });
  it("handles product list errors and retries", async () => {
    products.mockRejectedValueOnce(new Error("Products failed"));
    const { result } = renderHook(() => useProducts(""));
    await waitFor(() => expect(result.current.error).toBe("Products failed"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data).toEqual(productList));
    expect(result.current.error).toBeNull();
  });
  it("loads categories with an abort signal", async () => {
    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.data).toEqual(categoryList));
    expect(categories).toHaveBeenCalledWith(expect.any(AbortSignal));
  });
  it("handles category errors and retries", async () => {
    categories.mockRejectedValueOnce(new Error("Categories failed"));
    const { result } = renderHook(() => useCategories());
    await waitFor(() => expect(result.current.error).toBe("Categories failed"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data).toEqual(categoryList));
  });
  it("loads a product by ID", async () => {
    const { result } = renderHook(() => useProduct("1"));
    await waitFor(() => expect(result.current.data).toEqual(productData));
    expect(product).toHaveBeenCalledWith("1", expect.any(AbortSignal));
  });
  it("reloads on ID change and aborts the previous request", async () => {
    const { result, rerender } = renderHook(({ id }) => useProduct(id), {
      initialProps: { id: "1" },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    rerender({ id: "2" });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(product).toHaveBeenLastCalledWith("2", expect.any(AbortSignal));
    expect(product.mock.calls[0][1]?.aborted).toBe(true);
  });
  it("handles product detail errors and retries", async () => {
    product.mockRejectedValueOnce(new Error("Product not found"));
    const { result } = renderHook(() => useProduct("1"));
    await waitFor(() => expect(result.current.error).toBe("Product not found"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data).toEqual(productData));
  });
  it("aborts category requests on unmount", () => {
    const { unmount } = renderHook(() => useCategories());
    unmount();
    expect(categories.mock.calls[0][0]?.aborted).toBe(true);
  });
});
