import "dotenv/config";
import { scriptDb } from "./lib/db";

export async function ensureRiderWalletColumns() {
  const { sql } = scriptDb();
  await sql`
    ALTER TABLE "riders" ADD COLUMN IF NOT EXISTS "commission_percent" numeric(5, 2)
  `;
  await sql`
    ALTER TABLE "deliveries" ADD COLUMN IF NOT EXISTS "handoff_proof_photo_key" text
  `;
  await sql`
    ALTER TABLE "deliveries" ADD COLUMN IF NOT EXISTS "rider_commission_percent_applied" numeric(5, 2)
  `;
  await sql.end();
}

if (process.argv[1]?.includes("ensure-rider-wallet-columns")) {
  ensureRiderWalletColumns()
    .then(() => console.log("rider wallet columns ready"))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}