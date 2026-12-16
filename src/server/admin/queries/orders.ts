import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riders } from "@/db/schema/delivery";
import { orders } from "@/db/schema/orders";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminOrders(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(
      or(
        ilike(orders.customerName, like),
        ilike(orders.customerPhone, like),
        sql`cast(${orders.orderNumber} as text) ilike ${like}`,
      ),
    );
  }
  if (params.filters.status) {
    parts.push(eq(orders.status, params.filters.status as typeof orders.status.enumValues[number]));
  }
  if (params.filters.type) {
    parts.push(eq(orders.type, params.filters.type as typeof orders.type.enumValues[number]));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    createdAt: ["asc", "desc"],
    orderNumber: ["asc", "desc"],
    totalSantim: ["asc", "desc"],
  }, { field: "createdAt", dir: "desc" });

  const col =
    field === "orderNumber"
      ? orders.orderNumber
      : field === "totalSantim"
        ? orders.totalSantim
        : orders.createdAt;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      type: orders.type,
      customerName: orders.customerName,
      customerPhone: orders.customerPhone,
      totalSantim: orders.totalSantim,
      createdAt: orders.createdAt,
      deliveryDestLat: deliveries.destLat,
      deliveryDestLng: deliveries.destLng,
      deliveryLandmark: deliveries.landmarkNote,
      riderLastLat: riders.lastLat,
      riderLastLng: riders.lastLng,
    })
    .from(orders)
    .leftJoin(deliveries, eq(deliveries.orderId, orders.id))
    .leftJoin(riders, eq(riders.id, deliveries.riderId))
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}