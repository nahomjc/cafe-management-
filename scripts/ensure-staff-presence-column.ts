import "dotenv/config";
import { scriptDb } from "./lib/db";

/** Adds users.last_seen_at for admin team presence (power/outage visibility). */
export async function ensureStaffPresenceColumn() {
  const { sql } = scriptDb();
  await sql`
    ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_seen_at" timestamptz
  `;
  await sql.end();
}

if (process.argv[1]?.includes("ensure-staff-presence-column")) {
  ensureStaffPresenceColumn()
    .then(() => console.log("users.last_seen_at ready"))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}