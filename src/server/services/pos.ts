import "server-only";
import { getDb } from "@/db/client";
import {
  orders,
  orderItems,
  orderStatusHistory,
  payments,
} from "@/db/schema/orders";
import { priceCart, type CartLineInput } from "@/server/services/pricing";
import { deductStockForOrder } from "@/server/services/stock";
import { createPublicOrderToken } from "@/lib/tokens";

export type PosOrderInput = {
  type: "dine_in" | "takeaway";
  lines: CartLineInput[];
  tableNumber?: string;
  notes?: string;
  placedByUserId: string;
  customerName?: string;
};

export async function createPosOrder(input: PosOrderInput) {
  const { lines, subtotalSantim } = await priceCart(input.lines);
  const totalSantim = subtotalSantim;
  const token = createPublicOrderToken();

  const db = getDb();
  const order = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(orders)
      .values({
        publicToken: token,
        source: "pos",
        type: input.type,
        status: "completed",
        customerName: input.customerName ?? "Walk-in",
        tableNumber: input.tableNumber ?? null,
        notes: input.notes ?? null,
        subtotalSantim,
        deliveryFeeSantim: 0,
        discountSantim: 0,
        totalSantim,
        placedByUserId: input.placedByUserId,
        acceptedAt: new Date(),
        readyAt: new Date(),
        completedAt: new Date(),
      })
      .returning();

    if (!row) throw new Error("ORDER_CREATE_FAILED");

    for (const line of lines) {
      await tx.insert(orderItems).values({
        orderId: row.id,
        menuItemId: line.menuItemId,
        nameSnapshot: line.nameSnapshot,
        unitPriceSantim: line.unitPriceSantim,
        optionsSnapshot: line.optionsSnapshot,
        quantity: line.quantity,
        lineTotalSantim: line.lineTotalSantim,
        notes: line.notes,
      });
    }

    await tx.insert(payments).values({
      orderId: row.id,
      method: "cash",
      intentMethod: "cash",
      status: "collected",
      amountDueSantim: totalSantim,
      collectedAmountSantim: totalSantim,
      collectedByUserId: input.placedByUserId,
      collectedAt: new Date(),
    });

    await tx.insert(orderStatusHistory).values({
      orderId: row.id,
      fromStatus: null,
      toStatus: "completed",
      actorType: "user",
      actorId: input.placedByUserId,
      note: "POS cash sale",
    });

    await deductStockForOrder(row.id, tx);

    return row;
  });

  return { orderNumber: order.orderNumber, orderId: order.id };
}