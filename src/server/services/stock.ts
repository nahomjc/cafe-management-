import "server-only";
import { and, eq } from "drizzle-orm";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { PostgresJsQueryResultHKT } from "drizzle-orm/postgres-js";
import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { orderItems, orders } from "@/db/schema/orders";
import { recipes, ingredients, stockMovements } from "@/db/schema/inventory";

type Tx = PgTransaction<
  PostgresJsQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

export async function deductStockForOrder(orderId: string, tx?: Tx) {
  const db = tx ?? getDb();
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));

  for (const item of items) {
    const recipeRows = await db
      .select()
      .from(recipes)
      .where(eq(recipes.menuItemId, item.menuItemId));

    for (const r of recipeRows) {
      const qty = Number(r.quantity) * item.quantity;
      const exists = await db
        .select()
        .from(stockMovements)
        .where(
          and(
            eq(stockMovements.orderItemId, item.id),
            eq(stockMovements.ingredientId, r.ingredientId),
            eq(stockMovements.type, "sale"),
          ),
        )
        .limit(1);
      if (exists.length > 0) continue;

      const [ing] = await db
        .select()
        .from(ingredients)
        .where(eq(ingredients.id, r.ingredientId))
        .limit(1);
      if (!ing) continue;

      const balance = Number(ing.currentStock) - qty;
      await db.insert(stockMovements).values({
        ingredientId: r.ingredientId,
        type: "sale",
        quantityDelta: String(-qty),
        orderItemId: item.id,
        balanceAfter: String(balance),
      });
      await db
        .update(ingredients)
        .set({ currentStock: String(balance), updatedAt: new Date() })
        .where(eq(ingredients.id, r.ingredientId));
    }
  }

  await db
    .update(orders)
    .set({ stockDeductedAt: new Date() })
    .where(eq(orders.id, orderId));
}

export async function reverseStockForOrder(orderId: string, tx?: Tx) {
  const db = tx ?? getDb();
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));

  for (const item of items) {
    const sales = await db
      .select()
      .from(stockMovements)
      .where(
        and(
          eq(stockMovements.orderItemId, item.id),
          eq(stockMovements.type, "sale"),
        ),
      );

    for (const sale of sales) {
      const reversed = await db
        .select()
        .from(stockMovements)
        .where(
          and(
            eq(stockMovements.orderItemId, item.id),
            eq(stockMovements.ingredientId, sale.ingredientId),
            eq(stockMovements.type, "sale_reversal"),
          ),
        )
        .limit(1);
      if (reversed.length > 0) continue;

      const qty = Math.abs(Number(sale.quantityDelta));
      const [ing] = await db
        .select()
        .from(ingredients)
        .where(eq(ingredients.id, sale.ingredientId))
        .limit(1);
      if (!ing) continue;

      const balance = Number(ing.currentStock) + qty;
      await db.insert(stockMovements).values({
        ingredientId: sale.ingredientId,
        type: "sale_reversal",
        quantityDelta: String(qty),
        orderItemId: item.id,
        balanceAfter: String(balance),
      });
      await db
        .update(ingredients)
        .set({ currentStock: String(balance), updatedAt: new Date() })
        .where(eq(ingredients.id, sale.ingredientId));
    }
  }

  await db
    .update(orders)
    .set({ stockDeductedAt: null, updatedAt: new Date() })
    .where(eq(orders.id, orderId));
}