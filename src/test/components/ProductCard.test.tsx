import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ProductCard from "../../components/ProductCard";
import { products } from "../fixtures";

describe("ProductCard", () => {
  it("displays title, price, image, rating and product link", () => {
    render(
      <MemoryRouter>
        <ProductCard product={products[0]} listingSearch="" />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Apple Phone" }),
    ).toBeInTheDocument();
    expect(screen.getByText("$500.00")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Apple Phone" })).toHaveAttribute(
      "src",
      products[0].thumbnail,
    );
    expect(screen.getByLabelText("Rating 4.5 out of 5")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Apple Phone" }),
    ).toHaveAttribute("href", "/product/1");
  });
  it("navigates to details with the previous listing search", async () => {
    const listingSearch = "?category=smartphones&min=400";
    function DetailProbe() {
      const location = useLocation();
      return <p>{location.state.listingSearch}</p>;
    }
    render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ProductCard
                product={products[0]}
                listingSearch={listingSearch}
              />
            }
          />
          <Route path="/product/:id" element={<DetailProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.click(
      screen.getByRole("link", { name: "View Apple Phone" }),
    );
    expect(screen.getByText(listingSearch)).toBeInTheDocument();
  });
  it("uses the first gallery image when a thumbnail is absent", () => {
    render(
      <MemoryRouter>
        <ProductCard
          product={{
            ...products[0],
            thumbnail: "",
            images: ["https://example.test/full.png"],
          }}
          listingSearch=""
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("img", { name: "Apple Phone" })).toHaveAttribute(
      "src",
      "https://example.test/full.png",
    );
  });
});
