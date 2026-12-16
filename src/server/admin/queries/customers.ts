import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { customers } from "@/db/schema/identity";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminCustomers(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(or(ilike(customers.name, like), ilike(customers.phone, like)));
  }
  if (params.filters.blocked === "true") {
    parts.push(eq(customers.isBlocked, true));
  } else if (params.filters.blocked === "false") {
    parts.push(eq(customers.isBlocked, false));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(customers)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    lastOrderAt: ["asc", "desc"],
    name: ["asc", "desc"],
    ordersCount: ["asc", "desc"],
    totalSpentSantim: ["asc", "desc"],
  }, { field: "lastOrderAt", dir: "desc" });

  const col =
    field === "name"
      ? customers.name
      : field === "ordersCount"
        ? customers.ordersCount
        : field === "totalSpentSantim"
          ? customers.totalSpentSantim
          : customers.lastOrderAt;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select()
    .from(customers)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}