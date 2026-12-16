import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema/orders";
import { ratings } from "@/db/schema/misc";
import { jsonError, jsonOk } from "@/lib/api/response";

const bodySchema = z.object({
  stars: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
  deliveryStars: z.number().int().min(1).max(5).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError("VALIDATION", "Invalid rating", 400);
  }

  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.publicToken, token))
    .limit(1);

  if (!order) return jsonError("NOT_FOUND", "Order not found", 404);
  if (order.status !== "completed") {
    return jsonError("INVALID_STATE", "Order not completed yet", 409);
  }

  const [existing] = await db
    .select()
    .from(ratings)
    .where(eq(ratings.orderId, order.id))
    .limit(1);
  if (existing) {
    return jsonError("ALREADY_RATED", "Already rated", 409);
  }

  await db.insert(ratings).values({
    orderId: order.id,
    stars: parsed.data.stars,
    comment: parsed.data.comment ?? null,
    deliveryStars:
      order.type === "delivery" ? (parsed.data.deliveryStars ?? null) : null,
  });

  return jsonOk({ ok: true });
}