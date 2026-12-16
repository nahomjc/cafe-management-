import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminStaff(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(
      or(
        ilike(users.name, like),
        ilike(users.username, like),
        ilike(users.email, like),
      ),
    );
  }
  if (params.filters.role) {
    parts.push(eq(users.role, params.filters.role as typeof users.role.enumValues[number]));
  }
  if (params.filters.active === "true") parts.push(eq(users.isActive, true));
  if (params.filters.active === "false") parts.push(eq(users.isActive, false));
  const where = parts.length ? and(...parts) : undefined;

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    username: ["asc", "desc"],
    name: ["asc", "desc"],
    role: ["asc", "desc"],
  }, { field: "username", dir: "asc" });

  const col =
    field === "name" ? users.name : field === "role" ? users.role : users.username;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select()
    .from(users)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}