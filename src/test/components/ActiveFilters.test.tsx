import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ActiveFilters from "../../components/ActiveFilters";
import type { Filters } from "../../types/product";

const defaultFilters: Filters = {
  category: "",
  brands: [],
  min: "",
  max: "",
  minRating: 0,
  query: "",
  page: 1,
};

const mountActiveFilters = (filters: Partial<Filters> = {}) => {
  const onChange = vi.fn();
  const onClear = vi.fn();
  const user = userEvent.setup();

  const result = render(
    <ActiveFilters
      filters={{ ...defaultFilters, ...filters }}
      onChange={onChange}
      onClear={onClear}
    />,
  );

  return {
    ...result,
    user,
    onChange,
    onClear,
  };
};

describe("ActiveFilters", () => {
  it("does not render when no filters are active", () => {
    const { container } = mountActiveFilters();

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the selected category chip", () => {
    mountActiveFilters({
      category: "smartphones",
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Smartphones",
      }),
    ).toBeInTheDocument();
  });

  it("removes the selected category filter", async () => {
    const { user, onChange } = mountActiveFilters({
      category: "smartphones",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: Smartphones",
      }),
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      category: "",
    });
  });

  it("renders multiple selected brand chips", () => {
    mountActiveFilters({
      brands: ["Apple", "Samsung"],
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Apple",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Samsung",
      }),
    ).toBeInTheDocument();
  });

  it("removes only the selected brand", async () => {
    const { user, onChange } = mountActiveFilters({
      brands: ["Apple", "Samsung"],
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: Apple",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      brands: ["Samsung"],
    });
  });

  it("removes the last selected brand", async () => {
    const { user, onChange } = mountActiveFilters({
      brands: ["Apple"],
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: Apple",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      brands: [],
    });
  });

  it("renders the selected price range", () => {
    mountActiveFilters({
      min: "100",
      max: "500",
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: $100.00 - $500.00",
      }),
    ).toBeInTheDocument();
  });

  it("renders only the minimum price when maximum is empty", () => {
    mountActiveFilters({
      min: "100",
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Min: $100.00",
      }),
    ).toBeInTheDocument();
  });

  it("renders only the maximum price when minimum is empty", () => {
    mountActiveFilters({
      max: "500",
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Max: $500.00",
      }),
    ).toBeInTheDocument();
  });

  it("clears both minimum and maximum price filters", async () => {
    const { user, onChange } = mountActiveFilters({
      min: "100",
      max: "500",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: $100.00 - $500.00",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      min: "",
      max: "",
    });
  });

  it("renders the selected customer rating chip", () => {
    mountActiveFilters({
      minRating: 4,
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: 4 ★ & Up",
      }),
    ).toBeInTheDocument();
  });

  it("removes the selected customer rating filter", async () => {
    const { user, onChange } = mountActiveFilters({
      minRating: 4,
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: 4 ★ & Up",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      minRating: 0,
    });
  });

  it("renders the active search query chip", () => {
    mountActiveFilters({
      query: "phone",
    });

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Search: phone",
      }),
    ).toBeInTheDocument();
  });

  it("clears the active search query", async () => {
    const { user, onChange } = mountActiveFilters({
      query: "phone",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Remove filter: Search: phone",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      query: "",
    });
  });

  it("does not render a whitespace-only search query", () => {
    const { container } = mountActiveFilters({
      query: "   ",
    });

    expect(container).toBeEmptyDOMElement();
  });

  it("renders all active filters together", () => {
    mountActiveFilters({
      category: "smartphones",
      brands: ["Apple", "Samsung"],
      min: "100",
      max: "500",
      minRating: 4,
      query: "phone",
    });

    expect(
      screen.getAllByRole("button", {
        name: /^Remove filter:/,
      }),
    ).toHaveLength(6);

    expect(
      screen.getByRole("button", {
        name: "Clear all active filters",
      }),
    ).toBeInTheDocument();
  });

  it("calls onClear when Clear all is clicked", async () => {
    const { user, onClear, onChange } = mountActiveFilters({
      category: "smartphones",
      brands: ["Apple"],
      minRating: 4,
    });

    await user.click(
      screen.getByRole("button", {
        name: "Clear all active filters",
      }),
    );

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports keyboard interaction when removing a filter", async () => {
    const { user, onChange } = mountActiveFilters({
      category: "smartphones",
    });

    await user.tab();

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Smartphones",
      }),
    ).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenCalledWith({
      category: "",
    });
  });

  it("updates the displayed chips when filter props change", () => {
    const { rerender, onChange, onClear } = mountActiveFilters({
      brands: ["Apple", "Samsung"],
    });

    rerender(
      <ActiveFilters
        filters={{
          ...defaultFilters,
          brands: ["Samsung"],
        }}
        onChange={onChange}
        onClear={onClear}
      />,
    );

    expect(
      screen.queryByRole("button", {
        name: "Remove filter: Apple",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Remove filter: Samsung",
      }),
    ).toBeInTheDocument();
  });

  it("does not render chips when only pagination is active", () => {
    const { container } = mountActiveFilters({
      page: 3,
    });

    expect(container).toBeEmptyDOMElement();
  });
});
