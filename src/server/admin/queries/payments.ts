import "server-only";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, payments } from "@/db/schema/orders";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminPendingPayments(params: AdminListParams) {
  const db = getDb();
  const baseParts = [
    inArray(payments.method, ["telebirr", "cbe"]),
    eq(payments.status, "pending_verification"),
  ];
  if (params.q) {
    const like = `%${params.q}%`;
    baseParts.push(
      or(
        ilike(orders.customerName, like),
        sql`cast(${orders.orderNumber} as text) like ${like}`,
      )!,
    );
  }
  if (params.filters.method) {
    baseParts.push(eq(payments.method, params.filters.method as "telebirr" | "cbe"));
  }
  const where = and(...baseParts);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(
    params.sort,
    { proofUploadedAt: ["asc", "desc"], orderNumber: ["asc", "desc"] },
    { field: "proofUploadedAt", dir: "desc" },
  );

  const orderBy =
    field === "orderNumber"
      ? dir === "asc"
        ? asc(orders.orderNumber)
        : desc(orders.orderNumber)
      : dir === "asc"
        ? asc(payments.proofUploadedAt)
        : desc(payments.proofUploadedAt);

  const rows = await db
    .select({
      payment: payments,
      order: orders,
    })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}