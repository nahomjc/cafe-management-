import { describe, expect, it } from "vitest";
import { formatETB } from "@/lib/money";

describe("formatETB", () => {
  it("formats whole birr without decimals", () => {
    expect(formatETB(4500)).toBe("ETB 45");
  });

  it("formats fractional birr", () => {
    expect(formatETB(4550)).toBe("ETB 45.50");
  });
});