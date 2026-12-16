import "dotenv/config";
import { scriptDb } from "./lib/db";

export async function ensureAvatarColumns() {
  const { sql } = scriptDb();
  await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar_key" text`;
  await sql`ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "avatar_key" text`;
  await sql`ALTER TABLE "riders" ADD COLUMN IF NOT EXISTS "avatar_key" text`;
  await sql.end();
}

if (process.argv[1]?.includes("ensure-avatar-columns")) {
  ensureAvatarColumns()
    .then(() => console.log("avatar_key columns ready"))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}