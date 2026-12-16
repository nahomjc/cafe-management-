import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const db = getDb();
  const windowStart = new Date(
    Math.floor(Date.now() / windowMs) * windowMs,
  );

  const rows = await db.execute(sql`
    INSERT INTO rate_limits (key, window_start, count)
    VALUES (${key}, ${windowStart.toISOString()}::timestamptz, 1)
    ON CONFLICT (key, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count
  `);

  const first = rows[0] as { count?: number } | undefined;
  const count = Number(first?.count ?? 1);
  if (count > limit) {
    const retryAfterSec = Math.ceil(
      (windowStart.getTime() + windowMs - Date.now()) / 1000,
    );
    return { allowed: false, retryAfterSec: Math.max(1, retryAfterSec) };
  }
  return { allowed: true };
}