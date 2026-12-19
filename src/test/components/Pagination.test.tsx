import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Pagination from "../../components/Pagination";

describe("Pagination", () => {
  it("does not show controls for a single page", () => {
    render(<Pagination page={1} totalPages={1} onChange={vi.fn()} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
  it("marks the current page and disables Previous on page one", () => {
    render(<Pagination page={1} totalPages={4} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
  });
  it("calls onChange on next, previous and numbered buttons", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination page={3} totalPages={8} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.click(screen.getByRole("button", { name: "Page 5" }));
    expect(onChange).toHaveBeenLastCalledWith(5);
  });
  it("disables Next on the last page and shows a five-page window", () => {
    render(
      <Pagination
        page={10}
        totalPages={10}
        label="Image pagination"
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("navigation", { name: "Image pagination" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Page 6" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 10" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.queryByRole("button", { name: "Page 5" }),
    ).not.toBeInTheDocument();
  });
});
