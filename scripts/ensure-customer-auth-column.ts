import "dotenv/config";
import { scriptDb } from "./lib/db";

/** Adds customers.password_hash if missing (customer sign-in at checkout). */
export async function ensureCustomerAuthColumn() {
  const { sql } = scriptDb();
  await sql`
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "password_hash" text
  `;
  await sql.end();
}

if (process.argv[1]?.includes("ensure-customer-auth-column")) {
  ensureCustomerAuthColumn()
    .then(() => console.log("customers.password_hash ready"))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}