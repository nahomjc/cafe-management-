import { readFileSync } from "fs";
import path from "path";
import type { Page } from "@playwright/test";

export function staffPassword(): string {
  const raw = readFileSync(
    path.join(__dirname, ".auth-state.json"),
    "utf8",
  );
  return (JSON.parse(raw) as { password: string }).password;
}

export async function loginStaff(page: Page, username: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.locator('input[autocomplete="username"]').fill(username);
  await page.locator('input[type="password"]').fill(staffPassword());
  await Promise.all([
    page.waitForURL(/\/admin/, { timeout: 45_000 }),
    page.getByRole("button", { name: /sign in/i }).click(),
  ]);
}

export async function findMenuItemId(
  request: import("@playwright/test").APIRequestContext,
  namePart: string,
): Promise<string> {
  let res = await request.get("/api/menu");
  if (!res.ok()) {
    await new Promise((r) => setTimeout(r, 2000));
    res = await request.get("/api/menu");
  }
  if (!res.ok()) {
    throw new Error(`menu fetch failed: ${res.status()} ${await res.text()}`);
  }
  const body = (await res.json()) as {
    data?: { items?: { id: string; nameEn: string }[] };
    items?: { id: string; nameEn: string }[];
  };
  const items = body.data?.items ?? body.items ?? [];
  for (const item of items) {
    if (item.nameEn.includes(namePart)) return item.id;
  }
  throw new Error(`menu item not found: ${namePart}`);
}