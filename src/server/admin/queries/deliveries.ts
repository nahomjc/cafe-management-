import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riders } from "@/db/schema/delivery";
import { orders } from "@/db/schema/orders";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminDeliveries(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(
      or(
        ilike(deliveries.landmarkNote, like),
        sql`cast(${orders.orderNumber} as text) like ${like}`,
      ),
    );
  }
  if (params.filters.status) {
    parts.push(eq(deliveries.status, params.filters.status as typeof deliveries.status.enumValues[number]));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countBase = db
    .select({ count: sql<number>`count(*)::int` })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId));
  const countRows = where
    ? await countBase.where(where)
    : await countBase;
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(
    params.sort,
    { createdAt: ["asc", "desc"], orderNumber: ["asc", "desc"] },
    { field: "createdAt", dir: "desc" },
  );

  const orderBy =
    field === "orderNumber"
      ? dir === "asc"
        ? asc(orders.orderNumber)
        : desc(orders.orderNumber)
      : dir === "asc"
        ? asc(deliveries.createdAt)
        : desc(deliveries.createdAt);

  const rows = await db
    .select({
      deliveryId: deliveries.id,
      status: deliveries.status,
      landmarkNote: deliveries.landmarkNote,
      deliveryFeeSantim: deliveries.deliveryFeeSantim,
      createdAt: deliveries.createdAt,
      orderNumber: orders.orderNumber,
      totalSantim: orders.totalSantim,
      riderName: riders.name,
    })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .leftJoin(riders, eq(riders.id, deliveries.riderId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}