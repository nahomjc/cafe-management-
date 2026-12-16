import "dotenv/config";
import postgres from "postgres";

async function main() {
const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;
const sql = postgres(url, { prepare: false });

const tables = await sql`
  SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY 1
`;
console.log("public tables:", tables.length);

const settings = await sql`
  SELECT column_name FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'settings'
`;
console.log("settings columns:", settings.map((r) => r.column_name).join(", ") || "(none)");

try {
  const m = await sql`SELECT id, hash, created_at FROM drizzle.__drizzle_migrations ORDER BY id`;
  console.log("applied migrations:", m.length);
} catch (e) {
  console.log("migrations table:", e instanceof Error ? e.message : e);
}

await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});