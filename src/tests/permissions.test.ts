import { describe, expect, it } from "vitest";
import {
  canAccessAdminPath,
  rolesForAdminPath,
} from "@/lib/auth/permissions";

describe("admin permissions", () => {
  it("owner reaches settings", () => {
    expect(canAccessAdminPath("/admin/settings", "owner")).toBe(true);
    expect(canAccessAdminPath("/admin/settings", "cashier")).toBe(false);
  });

  it("kitchen reaches orders not pos", () => {
    expect(canAccessAdminPath("/admin/orders", "kitchen")).toBe(true);
    expect(canAccessAdminPath("/admin/pos", "kitchen")).toBe(false);
  });

  it("kitchen dashboard redirects via empty dashboard access", () => {
    expect(rolesForAdminPath("/admin")).not.toContain("kitchen");
  });

  it("cashier reaches transfers", () => {
    expect(canAccessAdminPath("/admin/payments", "cashier")).toBe(true);
  });
});