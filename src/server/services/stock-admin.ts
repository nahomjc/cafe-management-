import "server-only";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { ingredients, stockMovements } from "@/db/schema/inventory";

export type StockAdjustmentType = "purchase" | "waste" | "adjustment";

export async function recordStockMovement(input: {
  ingredientId: string;
  type: StockAdjustmentType;
  quantityDelta: number;
  reason?: string;
  userId: string;
}) {
  const db = getDb();
  const [ing] = await db
    .select()
    .from(ingredients)
    .where(eq(ingredients.id, input.ingredientId))
    .limit(1);
  if (!ing) throw new Error("NOT_FOUND");

  const balance = Number(ing.currentStock) + input.quantityDelta;
  await db.insert(stockMovements).values({
    ingredientId: input.ingredientId,
    type: input.type,
    quantityDelta: String(input.quantityDelta),
    userId: input.userId,
    reason: input.reason ?? null,
    balanceAfter: String(balance),
  });
  await db
    .update(ingredients)
    .set({ currentStock: String(balance), updatedAt: new Date() })
    .where(eq(ingredients.id, input.ingredientId));
}

export async function listStockMovements(ingredientId: string, limit = 30) {
  return getDb()
    .select()
    .from(stockMovements)
    .where(eq(stockMovements.ingredientId, ingredientId))
    .orderBy(desc(stockMovements.createdAt))
    .limit(limit);
}