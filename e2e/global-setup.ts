import { writeFileSync } from "fs";
import path from "path";

const password =
  process.env.E2E_STAFF_PASSWORD ??
  process.env.SEED_OWNER_PASSWORD ??
  "E2e-Seed-Password-12!";

export default async function globalSetup() {
  const authFile = path.join(__dirname, ".auth-state.json");
  writeFileSync(authFile, JSON.stringify({ password }), "utf8");

  if (!process.env.DATABASE_URL) {
    console.warn("E2E: DATABASE_URL not set — tests need a running DB");
  }
}