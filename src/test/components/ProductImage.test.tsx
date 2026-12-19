import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProductImage from "../../components/ProductImage";

describe("ProductImage", () => {
  it("renders alt text, source and lazy loading", () => {
    render(<ProductImage src="https://example.test/image.png" alt="Product" />);
    expect(screen.getByRole("img", { name: "Product" })).toHaveAttribute(
      "src",
      "https://example.test/image.png",
    );
    expect(screen.getByRole("img", { name: "Product" })).toHaveAttribute(
      "loading",
      "lazy",
    );
  });
  it("supports eager loading", () => {
    render(
      <ProductImage src="https://example.test/image.png" alt="Product" eager />,
    );
    expect(screen.getByRole("img", { name: "Product" })).toHaveAttribute(
      "loading",
      "eager",
    );
  });
  it("shows a fallback when no URL is provided", () => {
    render(<ProductImage alt="Product" />);
    expect(
      screen.getByRole("img", { name: "Product — image unavailable" }),
    ).toBeInTheDocument();
  });
  it("shows a fallback after an image error", () => {
    render(
      <ProductImage src="https://example.test/broken.png" alt="Product" />,
    );
    fireEvent.error(screen.getByRole("img", { name: "Product" }));
    expect(screen.getByText("Image unavailable")).toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "Product" }),
    ).not.toBeInTheDocument();
  });
});
