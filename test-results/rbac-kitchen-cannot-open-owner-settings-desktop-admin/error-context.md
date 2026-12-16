# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: rbac.spec.ts >> kitchen cannot open owner settings
- Location: e2e\rbac.spec.ts:4:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForURL: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e2]:
    - generic [ref=f1e3]:
      - heading "Barachiel Coffee" [level=1] [ref=f1e4]
      - paragraph [ref=f1e5]: Good Food · Great Coffee · Better Moments
    - generic [ref=f1e6]:
      - heading "Staff sign-in" [level=3] [ref=f1e7]
      - generic [ref=f1e8]:
        - generic [ref=f1e9]:
          - generic [ref=f1e10]: Username
          - textbox "Username" [required] [ref=f1e11]
        - generic [ref=f1e12]:
          - generic [ref=f1e13]: Password
          - textbox "Password" [required] [ref=f1e14]
        - button "Sign in" [ref=f1e15]
  - region "Notifications alt+T"
```

# Test source

```ts
  1  | import { readFileSync } from "fs";
  2  | import path from "path";
  3  | import type { Page } from "@playwright/test";
  4  | 
  5  | export function staffPassword(): string {
  6  |   const raw = readFileSync(
  7  |     path.join(__dirname, ".auth-state.json"),
  8  |     "utf8",
  9  |   );
  10 |   return (JSON.parse(raw) as { password: string }).password;
  11 | }
  12 | 
  13 | export async function loginStaff(page: Page, username: string) {
  14 |   await page.context().clearCookies();
  15 |   await page.goto("/login");
  16 |   await page.locator('input[autocomplete="username"]').fill(username);
  17 |   await page.locator('input[type="password"]').fill(staffPassword());
  18 |   await page.getByRole("button", { name: /sign in/i }).click();
> 19 |   await page.waitForURL(/\/admin/);
     |              ^ Error: page.waitForURL: Test timeout of 30000ms exceeded.
  20 | }
  21 | 
  22 | export async function findMenuItemId(
  23 |   request: import("@playwright/test").APIRequestContext,
  24 |   namePart: string,
  25 | ): Promise<string> {
  26 |   const res = await request.get("/api/menu");
  27 |   if (!res.ok()) throw new Error("menu fetch failed");
  28 |   const body = (await res.json()) as {
  29 |     data?: { items?: { id: string; nameEn: string }[] };
  30 |     items?: { id: string; nameEn: string }[];
  31 |   };
  32 |   const items = body.data?.items ?? body.items ?? [];
  33 |   for (const item of items) {
  34 |     if (item.nameEn.includes(namePart)) return item.id;
  35 |   }
  36 |   throw new Error(`menu item not found: ${namePart}`);
  37 | }
```