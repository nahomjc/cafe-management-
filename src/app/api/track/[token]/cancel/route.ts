import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, orderStatusHistory } from "@/db/schema/orders";
import { jsonError, jsonOk } from "@/lib/api/response";
import { assertTransition } from "@/lib/orders/state-machine";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.publicToken, token))
    .limit(1);

  if (!order) return jsonError("NOT_FOUND", "Order not found", 404);
  if (order.status !== "pending") {
    return jsonError("INVALID_STATE", "Order cannot be cancelled", 409);
  }

  assertTransition(order.status, "cancelled");

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        updatedAt: new Date(),
        cancelReason: "Cancelled by customer",
      })
      .where(eq(orders.id, order.id));

    await tx.insert(orderStatusHistory).values({
      orderId: order.id,
      fromStatus: order.status,
      toStatus: "cancelled",
      actorType: "customer",
      note: "Cancelled via tracking link",
    });
  });

  return jsonOk({ status: "cancelled" });
}