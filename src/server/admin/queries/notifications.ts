import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { notifications } from "@/db/schema/misc";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminNotifications(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(
      or(
        ilike(notifications.recipient, like),
        ilike(notifications.templateKey, like),
      ),
    );
  }
  if (params.filters.status) {
    parts.push(eq(notifications.status, params.filters.status as typeof notifications.status.enumValues[number]));
  }
  if (params.filters.channel) {
    parts.push(eq(notifications.channel, params.filters.channel as typeof notifications.channel.enumValues[number]));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countBase = db.select({ count: sql<number>`count(*)::int` }).from(notifications);
  const countRows = where ? await countBase.where(where) : await countBase;
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(
    params.sort,
    { createdAt: ["asc", "desc"] },
    { field: "createdAt", dir: "desc" },
  );
  const orderBy = dir === "asc" ? asc(notifications.createdAt) : desc(notifications.createdAt);

  const rows = await db
    .select()
    .from(notifications)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}