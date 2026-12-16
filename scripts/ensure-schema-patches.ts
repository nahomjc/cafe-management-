import "dotenv/config";
import { scriptDb } from "./lib/db";

/** Idempotent column/table patches not yet in drizzle-kit migrations. Run after pull. */
export async function ensureSchemaPatches() {
  const { sql } = scriptDb();

  await sql`ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "password_hash" text`;

  await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_seen_at" timestamptz`;
  await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar_key" text`;
  await sql`ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "avatar_key" text`;
  await sql`ALTER TABLE "riders" ADD COLUMN IF NOT EXISTS "avatar_key" text`;

  await sql`ALTER TABLE "riders" ADD COLUMN IF NOT EXISTS "commission_percent" numeric(5, 2)`;
  await sql`ALTER TABLE "deliveries" ADD COLUMN IF NOT EXISTS "handoff_proof_photo_key" text`;
  await sql`
    ALTER TABLE "deliveries" ADD COLUMN IF NOT EXISTS "rider_commission_percent_applied" numeric(5, 2)
  `;

  await sql.end();
}

if (process.argv[1]?.includes("ensure-schema-patches")) {
  ensureSchemaPatches()
    .then(() => console.log("Schema patches applied (users, customers, riders, deliveries)."))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}