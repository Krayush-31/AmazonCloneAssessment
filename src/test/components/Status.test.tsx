import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  DetailSkeleton,
  EmptyState,
  ErrorMessage,
  ProductSkeleton,
} from "../../components/Status";

describe("Status components", () => {
  it("shows a product skeleton loading status", () => {
    render(<ProductSkeleton />);
    expect(
      screen.getByRole("status", { name: "Loading products" }),
    ).toHaveAttribute("aria-busy", "true");
  });
  it("shows a detail skeleton loading status", () => {
    render(<DetailSkeleton />);
    expect(
      screen.getByRole("status", { name: "Loading product" }),
    ).toHaveAttribute("aria-busy", "true");
  });
  it("shows an error and invokes retry", async () => {
    const onRetry = vi.fn();
    render(<ErrorMessage message="Network error" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Network error");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it("does not show retry if no handler is provided", () => {
    render(<ErrorMessage message="Not found" />);
    expect(
      screen.queryByRole("button", { name: "Try again" }),
    ).not.toBeInTheDocument();
  });
  it("shows empty results and invokes clear", async () => {
    const onClear = vi.fn();
    render(<EmptyState message="Try different filters." onClear={onClear} />);
    expect(screen.getByText("No products found")).toBeInTheDocument();
    expect(screen.getByText("Try different filters.")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Clear filters" }),
    );
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
