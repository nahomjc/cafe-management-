import "server-only";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { ingredients } from "@/db/schema/inventory";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminIngredients(params: AdminListParams) {
  const db = getDb();
  const parts = [eq(ingredients.isActive, true)];
  if (params.q) parts.push(ilike(ingredients.name, `%${params.q}%`));
  if (params.filters.low === "true") {
    parts.push(sql`${ingredients.currentStock} <= ${ingredients.lowStockThreshold}`);
  }
  const where = and(...parts);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(ingredients)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    name: ["asc", "desc"],
    currentStock: ["asc", "desc"],
  }, { field: "name", dir: "asc" });

  const col = field === "currentStock" ? ingredients.currentStock : ingredients.name;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select({
      id: ingredients.id,
      name: ingredients.name,
      unit: ingredients.unit,
      currentStock: ingredients.currentStock,
      lowStockThreshold: ingredients.lowStockThreshold,
      isExample: ingredients.isExample,
    })
    .from(ingredients)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}