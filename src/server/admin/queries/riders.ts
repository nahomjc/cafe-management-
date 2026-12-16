import "server-only";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { riders, bikes } from "@/db/schema/delivery";
import { users } from "@/db/schema/identity";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminRiders(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    parts.push(ilike(riders.name, `%${params.q}%`));
  }
  if (params.filters.presence) {
    parts.push(eq(riders.presence, params.filters.presence as typeof riders.presence.enumValues[number]));
  }
  if (params.filters.type) {
    parts.push(eq(riders.type, params.filters.type as typeof riders.type.enumValues[number]));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countBase = db.select({ count: sql<number>`count(*)::int` }).from(riders);
  const countRows = where ? await countBase.where(where) : await countBase;
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(
    params.sort,
    { name: ["asc", "desc"] },
    { field: "name", dir: "asc" },
  );
  const orderBy = dir === "asc" ? asc(riders.name) : desc(riders.name);

  const rows = await db
    .select({
      rider: riders,
      username: users.username,
      bikeLabel: bikes.label,
      bikeIdentifier: bikes.identifier,
    })
    .from(riders)
    .leftJoin(users, eq(users.id, riders.userId))
    .leftJoin(bikes, eq(bikes.id, riders.bikeId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}