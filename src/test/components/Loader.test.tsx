import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Loader from "../../components/Loader";

describe("Loader", () => {
  it("exposes an accessible busy status when shown", () => {
    render(<Loader show ariaLabel="Loading products" />);
    expect(
      screen.getByRole("status", { name: "Loading products" }),
    ).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("loader")).toHaveClass("flex");
    expect(screen.getByTestId("loader")).not.toHaveClass("hidden");
  });
  it("hides and clears busy when show becomes false", () => {
    const { rerender } = render(<Loader show />);
    rerender(<Loader show={false} />);
    expect(screen.getByTestId("loader")).toHaveClass("hidden");
    expect(screen.getByTestId("loader")).toHaveAttribute("aria-busy", "false");
  });
  it("uses full-screen overlay and accepts custom styling", () => {
    render(
      <Loader
        show
        className="custom-container"
        loadingIconClass="custom-spinner"
      />,
    );
    const overlay = screen.getByTestId("loader");
    expect(overlay).toHaveClass("fixed", "inset-0", "custom-container");
    expect(overlay.firstElementChild).toHaveClass(
      "animate-spin",
      "custom-spinner",
    );
  });
});
