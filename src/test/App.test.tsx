import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { products } from "./fixtures";

function mockApi(failProducts = false) {
  const mock = vi.fn(async (input: RequestInfo | URL) => {
    const path = new URL(String(input)).pathname;
    if (path === "/products/categories")
      return Response.json([
        { slug: "smartphones", name: "Smartphones" },
        { slug: "laptops", name: "Laptops" },
      ]);
    if (path === "/products/1") return Response.json(products[0]);
    if (path === "/products/category/smartphones")
      return Response.json({
        products: products.filter((p) => p.category === "smartphones"),
        total: 2,
      });
    if (path === "/products")
      return failProducts
        ? new Response(null, { status: 500 })
        : Response.json({ products, total: 4 });
    return new Response(null, { status: 404 });
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}
function mount(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
afterEach(() => vi.unstubAllGlobals());

describe("product catalogue", () => {
  it("calls the category endpoint, combines filters and restores filters when returning from details", async () => {
    const mock = mockApi();
    const user = userEvent.setup();
    mount();
    await screen.findByRole("link", { name: "View Apple Laptop" });
    await user.click(await screen.findByRole("radio", { name: "Smartphones" }));
    await waitFor(() =>
      expect(mock).toHaveBeenCalledWith(
        expect.stringContaining("/products/category/smartphones?limit=0"),
        expect.anything(),
      ),
    );
    await screen.findByRole("link", { name: "View Apple Phone" });
    await user.click(await screen.findByRole("checkbox", { name: "Apple" }));
    await user.type(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
      "400",
    );
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(
      screen.queryByRole("link", { name: "View Samsung Phone" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "View Apple Phone" }));
    expect(
      await screen.findByRole("heading", { name: "Apple Phone" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Very good!")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Back" }));
    expect(
      await screen.findByRole("link", { name: "View Apple Phone" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Smartphones" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Apple" })).toBeChecked();
    expect(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
    ).toHaveValue(400);
  });
  it("shows and retries a failed product request", async () => {
    const mock = mockApi(true);
    mount();
    expect(
      await screen.findByText("Unable to load data. Please try again."),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() =>
      expect(
        mock.mock.calls.filter(([url]) => String(url).includes("/products?")),
      ).toHaveLength(2),
    );
  });
  it("supports direct detail navigation and return to the catalog", async () => {
    mockApi();
    mount("/product/1");
    expect(
      await screen.findByRole("heading", { name: "Apple Phone" }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Back" }));
    expect(
      await screen.findByRole("link", { name: "View Handbag" }),
    ).toBeInTheDocument();
  });
  it("filters by price only after Apply is clicked", async () => {
    mockApi();
    const user = userEvent.setup();
    mount();
    await screen.findByRole("link", { name: "View Samsung Phone" });
    await user.type(
      screen.getByRole("spinbutton", { name: "Minimum price" }),
      "400",
    );
    expect(
      screen.getByRole("link", { name: "View Samsung Phone" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(
      screen.queryByRole("link", { name: "View Samsung Phone" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Apple Phone" }),
    ).toBeInTheDocument();
  });
  it("shows the listing overlay during a pending API request and hides it afterwards", async () => {
    let resolveProducts!: (value: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveProducts = resolve;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes("categories") ? Response.json([]) : pending,
      ),
    );
    mount();
    expect(
      await screen.findByRole("status", { name: "Loading products" }),
    ).toHaveClass("flex");
    resolveProducts(Response.json({ products, total: products.length }));
    expect(
      await screen.findByRole("link", { name: "View Apple Phone" }),
    ).toBeInTheDocument();
  });
  it("shows the detail overlay during a pending request and renders the review and gallery", async () => {
    let resolveDetail!: (value: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveDetail = resolve;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => pending),
    );
    mount("/product/1");
    expect(
      await screen.findByRole("status", { name: "Loading product details" }),
    ).toHaveClass("flex");
    resolveDetail(
      Response.json({
        ...products[0],
        images: [
          "https://example.test/front.png",
          "https://example.test/back.png",
        ],
      }),
    );
    expect(
      await screen.findByRole("heading", { name: "Apple Phone" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("loader")).toHaveClass("hidden");
    expect(screen.getByText("Very good!")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Apple Phone — image 1" }),
    ).toHaveAttribute("src", "https://example.test/front.png");
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(
      screen.getByRole("img", { name: "Apple Phone — image 2" }),
    ).toHaveAttribute("src", "https://example.test/back.png");
  });
  it("reports a missing product and offers a return to the catalogue", async () => {
    mockApi();
    mount("/product/999");
    expect(
      await screen.findByText("The requested item was not found."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
