import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { getServerEnv } from "@/lib/env";

const globalForDb = globalThis as unknown as {
  sql?: ReturnType<typeof postgres>;
  db?: ReturnType<typeof drizzle<typeof schema>>;
};

function createClient() {
  const { DATABASE_URL } = getServerEnv();
  const sql = postgres(DATABASE_URL, {
    prepare: false,
    max: 10,
    idle_timeout: 20,
  });
  const db = drizzle(sql, { schema });
  return { sql, db };
}

export function getDb() {
  if (!globalForDb.db) {
    const created = createClient();
    globalForDb.sql = created.sql;
    globalForDb.db = created.db;
  }
  return globalForDb.db;
}

export type Db = ReturnType<typeof getDb>;