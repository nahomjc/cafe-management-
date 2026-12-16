import "server-only";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { expenseCategories, expenses } from "@/db/schema/inventory";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminExpenses(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    parts.push(ilike(expenses.note, `%${params.q}%`));
  }
  if (params.filters.categoryId) {
    parts.push(eq(expenses.categoryId, params.filters.categoryId));
  }
  const where = parts.length ? and(...parts) : undefined;

  const base = db
    .select({ count: sql<number>`count(*)::int` })
    .from(expenses);
  const countRows = where ? await base.where(where) : await base;
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    expenseDate: ["asc", "desc"],
    amountSantim: ["asc", "desc"],
  }, { field: "expenseDate", dir: "desc" });

  const col =
    field === "amountSantim" ? expenses.amountSantim : expenses.expenseDate;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select({
      id: expenses.id,
      categoryId: expenses.categoryId,
      categoryName: expenseCategories.name,
      amountSantim: expenses.amountSantim,
      expenseDate: expenses.expenseDate,
      note: expenses.note,
    })
    .from(expenses)
    .innerJoin(expenseCategories, eq(expenseCategories.id, expenses.categoryId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}