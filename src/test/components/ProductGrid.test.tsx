import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ProductGrid from "../../components/ProductGrid";
import { products } from "../fixtures";

describe("ProductGrid", () => {
  it("renders one navigable card for each product", () => {
    render(
      <MemoryRouter>
        <ProductGrid products={products} listingSearch="" />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("link")).toHaveLength(products.length);
    products.forEach((p) =>
      expect(
        screen.getByRole("link", { name: `View ${p.title}` }),
      ).toHaveAttribute("href", `/product/${p.id}`),
    );
  });
  it("renders no cards for an empty collection", () => {
    render(
      <MemoryRouter>
        <ProductGrid products={[]} listingSearch="" />
      </MemoryRouter>,
    );
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
