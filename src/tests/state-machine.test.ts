import { describe, expect, it } from "vitest";
import {
  assertTransition,
  canTransition,
  roleMayTransition,
} from "@/lib/orders/state-machine";

describe("order state machine", () => {
  it("allows pending → accepted", () => {
    expect(canTransition("pending", "accepted")).toBe(true);
  });

  it("blocks completed → pending", () => {
    expect(canTransition("completed", "pending")).toBe(false);
    expect(() => assertTransition("completed", "pending")).toThrow();
  });

  it("kitchen may only preparing/ready", () => {
    expect(roleMayTransition("kitchen", "accepted", "preparing")).toBe(true);
    expect(roleMayTransition("kitchen", "pending", "accepted")).toBe(false);
  });
});