import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

const E2E_PASSWORD =
  process.env.E2E_STAFF_PASSWORD ??
  process.env.SEED_OWNER_PASSWORD ??
  "E2e-Seed-Password-12!";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  globalSetup: "./e2e/global-setup.ts",
  projects: [
    {
      name: "setup",
      testMatch: /global\.seed\.spec\.ts/,
    },
    {
      name: "desktop-admin",
      dependencies: ["setup"],
      testIgnore: /global\.seed\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://127.0.0.1:3000/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      TELEGRAM_DRIVER: "fake",
      SMS_PROVIDER: "console",
      STORAGE_DRIVER: "local",
      SEED_OWNER_PASSWORD: E2E_PASSWORD,
      TELEGRAM_WEBHOOK_SECRET:
        process.env.TELEGRAM_WEBHOOK_SECRET ??
        "e2e-webhook-secret-32-characters-min",
      BETTER_AUTH_URL: "http://127.0.0.1:3000",
      NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3000",
    },
  },
});