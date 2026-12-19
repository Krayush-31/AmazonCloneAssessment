import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import Filters from "../../components/Filters";
import type { Filters as FilterValues } from "../../types/product";
import { readFilters } from "../../utils/products";

const defaultFilters = readFilters(new URLSearchParams());
const categories = [
  "Beauty",
  "Fragrances",
  "Furniture",
  "Groceries",
  "Laptops",
  "Smartphones",
  "Watches",
].map((name) => ({ slug: name.toLowerCase(), name }));

function mountFilters(
  overrides: Partial<React.ComponentProps<typeof Filters>> = {},
) {
  const callbacks = {
    onChange: vi.fn(),
    onClear: vi.fn(),
    onClose: vi.fn(),
    onApply: vi.fn(),
    retryCategories: vi.fn(),
  };
  function Harness() {
    const [filters, setFilters] = useState(overrides.filters ?? defaultFilters);
    return (
      <Filters
        categories={categories}
        categoriesLoading={false}
        categoriesError={null}
        productsLoading={false}
        brands={["Apple", "Samsung", "Sony"]}
        {...overrides}
        {...callbacks}
        filters={filters}
        onChange={(patch: Partial<FilterValues>) => {
          callbacks.onChange(patch);
          setFilters((current) => ({ ...current, ...patch }));
        }}
        onClear={() => {
          callbacks.onClear();
          setFilters(defaultFilters);
        }}
      />
    );
  }
  return { ...render(<Harness />), ...callbacks };
}

describe("Filters", () => {
  it("selects a category immediately without moving it", async () => {
    const { onChange } = mountFilters();
    const before = screen
      .getAllByRole("radio")
      .map((el) => el.parentElement?.textContent?.trim());
    expect(screen.getByRole("radio", { name: "All categories" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Fragrances" }));
    expect(onChange).toHaveBeenCalledWith({ category: "fragrances" });
    expect(screen.getByRole("radio", { name: "Fragrances" })).toBeChecked();
    expect(
      screen
        .getAllByRole("radio")
        .map((el) => el.parentElement?.textContent?.trim()),
    ).toEqual(before);
  });

  it("expands, collapses and searches dynamic categories", async () => {
    const user = userEvent.setup();
    mountFilters();
    expect(
      screen.queryByRole("radio", { name: "Watches" }),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Show all categories" }),
    );
    expect(screen.getByRole("radio", { name: "Watches" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show less" }));
    await user.type(
      screen.getByRole("textbox", { name: "Search categories" }),
      "watch",
    );
    expect(screen.getByRole("radio", { name: "Watches" })).toBeInTheDocument();
    expect(
      screen.queryByRole("radio", { name: "Beauty" }),
    ).not.toBeInTheDocument();
  });

  it("selects and deselects multiple brands immediately", async () => {
    const { onChange } = mountFilters();
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: "Apple" }));
    expect(onChange).toHaveBeenLastCalledWith({ brands: ["Apple"] });
    await user.click(screen.getByRole("checkbox", { name: "Samsung" }));
    expect(onChange).toHaveBeenLastCalledWith({ brands: ["Apple", "Samsung"] });
    await user.click(screen.getByRole("checkbox", { name: "Apple" }));
    expect(onChange).toHaveBeenLastCalledWith({ brands: ["Samsung"] });
    expect(screen.getByRole("checkbox", { name: "Apple" })).not.toBeChecked();
  });

  it("commits temporary price inputs only upon Apply", async () => {
    const user = userEvent.setup();
    const { onChange, onApply } = mountFilters();
    await user.type(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
      "100",
    );
    await user.type(
      screen.getByRole("spinbutton", { name: "Maximum price" }),
      "500",
    );
    expect(onChange).not.toHaveBeenCalled();
    expect(onApply).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ min: "100", max: "500" });
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it("disables Apply for a reversed price range", async () => {
    const user = userEvent.setup();
    const { onChange, onApply } = mountFilters();
    await user.type(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
      "500",
    );
    await user.type(
      screen.getByRole("spinbutton", { name: "Maximum price" }),
      "100",
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
    expect(onApply).not.toHaveBeenCalled();
  });

  it("restores applied price values and clears draft and committed filters", async () => {
    const user = userEvent.setup();
    const { onClear } = mountFilters({
      filters: {
        ...defaultFilters,
        category: "beauty",
        brands: ["Apple"],
        min: "50",
        max: "500",
      },
    });
    expect(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
    ).toHaveValue(50);
    expect(
      screen.getByRole("spinbutton", { name: "Maximum price" }),
    ).toHaveValue(500);
    await user.clear(screen.getByRole("spinbutton", { name: "Minimum price" }));
    await user.type(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
      "100",
    );
    await user.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
    ).toHaveValue(null);
    expect(
      screen.getByRole("spinbutton", { name: "Maximum price" }),
    ).toHaveValue(null);
    expect(screen.getByRole("radio", { name: "All categories" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Apple" })).not.toBeChecked();
  });

  it("displays category and brand loading states", () => {
    mountFilters({ categoriesLoading: true, productsLoading: true });
    expect(screen.getByText("Loading categories...")).toBeInTheDocument();
    expect(screen.getByText("Loading brands...")).toBeInTheDocument();
  });

  it("reports category errors and retries", async () => {
    const { retryCategories } = mountFilters({
      categoriesError: "Unable to load categories",
    });
    const error = screen.getByRole("alert");
    expect(error).toHaveTextContent("Unable to load categories");
    await userEvent.click(within(error).getByRole("button", { name: "Retry" }));
    expect(retryCategories).toHaveBeenCalledTimes(1);
  });

  it("shows empty brands and supports closing filters", async () => {
    const { onClose } = mountFilters({ brands: [] });
    expect(screen.getByText("No brands available.")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Close filters" }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Customer Reviews", () => {
  it("applies rating immediately", async () => {
    const { onChange } = mountFilters();
    const radio = screen.getByRole("radio", { name: "4 stars and up" });
    await userEvent.click(radio);
    expect(onChange).toHaveBeenCalledWith({ minRating: 4 });
    expect(radio).toBeChecked();
  });
  it("clears a rating-only filter", async () => {
    const { onClear } = mountFilters({
      filters: { ...defaultFilters, minRating: 4 },
    });
    await userEvent.click(
      screen.getByRole("button", { name: "Clear all filters" }),
    );
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("radio", { name: "All ratings" })).toBeChecked();
  });
});
