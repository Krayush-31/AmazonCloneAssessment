import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Rating from "../../components/Rating";

describe("Rating", () => {
  it("displays rounded accessible decimal rating", () => {
    render(<Rating rating={4.46} />);
    expect(screen.getByLabelText("Rating 4.5 out of 5")).toBeInTheDocument();
    expect(screen.getByText("(4.5)")).toBeInTheDocument();
  });
  it("clamps ratings above five", () => {
    render(<Rating rating={9} />);
    expect(screen.getByLabelText("Rating 5.0 out of 5")).toBeInTheDocument();
  });
  it("clamps negative ratings", () => {
    render(<Rating rating={-1} />);
    expect(screen.getByLabelText("Rating 0.0 out of 5")).toBeInTheDocument();
  });
});
