import "server-only";
import { timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { riders } from "@/db/schema/delivery";

export async function findRiderByTraccarToken(
  token: string,
): Promise<typeof riders.$inferSelect | null> {
  if (!token || token.length < 16) return null;
  const [row] = await getDb()
    .select()
    .from(riders)
    .where(eq(riders.traccarToken, token))
    .limit(1);
  if (!row) return null;
  return row;
}

export function tokensMatch(provided: string, stored: string): boolean {
  if (provided.length !== stored.length) return false;
  try {
    return timingSafeEqual(Buffer.from(provided), Buffer.from(stored));
  } catch {
    return false;
  }
}