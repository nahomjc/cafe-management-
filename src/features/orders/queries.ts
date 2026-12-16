"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  orderItems,
  orderStatusHistory,
  orders,
  payments,
} from "@/db/schema/orders";
import { bikes, deliveries, riders } from "@/db/schema/delivery";
import { requireRole } from "@/lib/auth/session";

export async function fetchOrderDetail(orderId: string) {
  await requireRole(["owner", "cashier", "kitchen"]);
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) return null;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .limit(1);
  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.orderId, orderId))
    .limit(1);
  const history = await db
    .select()
    .from(orderStatusHistory)
    .where(eq(orderStatusHistory.orderId, orderId));

  let assignedRider: {
    name: string;
    phone: string | null;
    lastLat: string | null;
    lastLng: string | null;
    bikeLabel: string | null;
    bikeIdentifier: string | null;
  } | null = null;

  if (delivery?.riderId) {
    const [row] = await db
      .select({
        name: riders.name,
        phone: riders.phone,
        lastLat: riders.lastLat,
        lastLng: riders.lastLng,
        bikeLabel: bikes.label,
        bikeIdentifier: bikes.identifier,
      })
      .from(riders)
      .leftJoin(bikes, eq(bikes.id, riders.bikeId))
      .where(eq(riders.id, delivery.riderId))
      .limit(1);
    if (row) assignedRider = row;
  }

  return {
    order,
    items,
    payment: payment ?? null,
    delivery: delivery ?? null,
    history,
    assignedRider,
  };
}