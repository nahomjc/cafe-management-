import { test, expect } from "@playwright/test";
import { loginStaff } from "./helpers";

test("kitchen cannot open owner settings", async ({ page }) => {
  await loginStaff(page, "kitchen1");
  await page.goto("/admin/settings");
  await expect(page).not.toHaveURL(/\/admin\/settings$/);
});