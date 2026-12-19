import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Header from "../../components/Header";

function mountHeader(
  overrides: Partial<React.ComponentProps<typeof Header>> = {},
) {
  const props = { query: "", onSearch: vi.fn(), onMenu: vi.fn(), ...overrides };
  return {
    ...render(
      <MemoryRouter>
        <Header {...props} />
      </MemoryRouter>,
    ),
    ...props,
  };
}

describe("Header", () => {
  it("updates a controlled search input", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    function Harness() {
      const [query, setQuery] = useState("");
      return (
        <Header
          query={query}
          onMenu={() => {}}
          onSearch={(value) => {
            setQuery(value);
            onSearch(value);
          }}
        />
      );
    }
    render(
      <MemoryRouter>
        <Harness />
      </MemoryRouter>,
    );
    const input = screen.getByRole("textbox", { name: "Search products" });
    await user.type(input, "phone");
    expect(input).toHaveValue("phone");
    expect(onSearch).toHaveBeenLastCalledWith("phone");
  });
  it("clears a search and hides clear when empty", async () => {
    const { onSearch, rerender } = mountHeader({ query: "phone" });
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onSearch).toHaveBeenCalledWith("");
    rerender(
      <MemoryRouter>
        <Header query="" onMenu={vi.fn()} onSearch={onSearch} />
      </MemoryRouter>,
    );
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
  });
  it("calls the menu handler and exposes expansion state", async () => {
    const { onMenu } = mountHeader({ menuExpanded: true });
    const button = screen.getByRole("button", { name: "Toggle filters" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(button);
    expect(onMenu).toHaveBeenCalledTimes(1);
  });
  it("submits a search and links to the catalogue", async () => {
    const onSubmitSearch = vi.fn();
    mountHeader({ query: "phone", onSubmitSearch });
    await userEvent.click(
      screen.getByRole("textbox", { name: "Search products" }),
    );
    await userEvent.keyboard("{Enter}");
    expect(onSubmitSearch).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("link", { name: "Browse all products" }),
    ).toHaveAttribute("href", "/");
  });
});
