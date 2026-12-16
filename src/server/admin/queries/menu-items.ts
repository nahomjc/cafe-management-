import "server-only";
import { and, asc, desc, eq, ilike, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, menuItems } from "@/db/schema/catalogue";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminMenuItems(params: AdminListParams) {
  const db = getDb();
  const parts = [eq(menuItems.isActive, true)];
  if (params.q) {
    parts.push(ilike(menuItems.nameEn, `%${params.q}%`));
  }
  if (params.filters.categoryId) {
    parts.push(eq(menuItems.categoryId, params.filters.categoryId));
  }
  if (params.filters.available === "true") {
    parts.push(eq(menuItems.isAvailable, true));
  } else if (params.filters.available === "false") {
    parts.push(eq(menuItems.isAvailable, false));
  }
  const where = and(...parts);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(menuItems)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    nameEn: ["asc", "desc"],
    priceSantim: ["asc", "desc"],
    sortOrder: ["asc", "desc"],
  }, { field: "sortOrder", dir: "asc" });

  const col =
    field === "priceSantim"
      ? menuItems.priceSantim
      : field === "nameEn"
        ? menuItems.nameEn
        : menuItems.sortOrder;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select({
      id: menuItems.id,
      categoryId: menuItems.categoryId,
      categoryName: categories.nameEn,
      nameEn: menuItems.nameEn,
      priceSantim: menuItems.priceSantim,
      isAvailable: menuItems.isAvailable,
      isExample: menuItems.isExample,
      imageKey: menuItems.imageKey,
    })
    .from(menuItems)
    .innerJoin(categories, eq(categories.id, menuItems.categoryId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return {
    rows: rows.map((r) => ({
      ...r,
      imageUrl: publicAssetUrl(r.imageKey),
    })),
    total,
  };
}