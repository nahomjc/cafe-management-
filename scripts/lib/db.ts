import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../src/db/schema";

export function scriptDb() {
  const url =
    process.env.DATABASE_URL_DIRECT ??
    process.env.DATABASE_URL ??
    "postgres://barachiel:barachiel@localhost:5433/barachiel";
  const sql = postgres(url, { prepare: false, max: 3 });
  return { sql, db: drizzle(sql, { schema }) };
}