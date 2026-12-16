import { describe, expect, it } from "vitest";
import { parseReportPeriod } from "@/lib/reports/period";

describe("parseReportPeriod", () => {
  it("parses today", () => {
    const p = parseReportPeriod("today");
    expect(p.to.getTime()).toBeGreaterThanOrEqual(p.from.getTime());
  });

  it("parses 7d", () => {
    const p = parseReportPeriod("7d");
    const days =
      (p.to.getTime() - p.from.getTime()) / (24 * 60 * 60 * 1000);
    expect(days).toBeGreaterThanOrEqual(6);
  });
});