import { describe, expect, it } from "vitest";
import { formatCurrency } from "@/utils/formatCurrency";

describe("formatCurrency", () => {
  it("formats an amount using Tanzanian shillings", () => {
    const result = formatCurrency(25000);

    expect(result).toContain("25,000");
  });

  it("formats zero correctly", () => {
    const result = formatCurrency(0);

    expect(result).toContain("0");
  });
});
