import { execSync } from "child_process";
import path from "path";
import { test, expect } from "@playwright/test";

test("prepare database and auth users", async ({ request }) => {
  const health = await request.get("/api/health");
  expect(health.ok()).toBeTruthy();

  const password =
    process.env.E2E_STAFF_PASSWORD ??
    process.env.SEED_OWNER_PASSWORD ??
    "E2e-Seed-Password-12!";

  execSync("pnpm db:seed", {
    cwd: path.join(__dirname, ".."),
    stdio: "inherit",
    env: {
      ...process.env,
      SEED_OWNER_PASSWORD: password,
      BETTER_AUTH_URL: "http://127.0.0.1:3000",
    },
  });

  const hookSecret =
    process.env.E2E_HOOK_SECRET ??
    process.env.TELEGRAM_WEBHOOK_SECRET ??
    "e2e-webhook-secret-32-characters-min";
  const rev = await request.post("/api/e2e/revalidate", {
    headers: { Authorization: `Bearer ${hookSecret}` },
  });
  expect(rev.ok()).toBeTruthy();
});