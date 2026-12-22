import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button component", () => {
  it("renders its label", () => {
    render(<Button>Add to Cart</Button>);

    expect(
      screen.getByRole("button", { name: "Add to Cart" })
    ).toBeInTheDocument();
  });

  it("responds to clicks", () => {
    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick}>
        Add to Cart
      </Button>
    );

    fireEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
