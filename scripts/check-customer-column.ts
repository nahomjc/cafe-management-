import "dotenv/config";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;
  const sql = postgres(url, { prepare: false, max: 1 });
  const rows = await sql`
    SELECT column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'customers'
  `;
  console.log(
    "customers columns:",
    rows.map((r) => r.column_name),
  );
  const has = rows.some((r) => r.column_name === "password_hash");
  console.log("password_hash:", has ? "yes" : "MISSING");
  await sql.end();
}
main();