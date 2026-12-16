import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riders, riderPayouts } from "@/db/schema/delivery";

export async function listUnpaidRiderEarnings() {
  return getDb()
    .select({
      riderId: riders.id,
      riderName: riders.name,
      riderType: riders.type,
      deliveriesCount: sql<number>`count(${deliveries.id})::int`,
      amountSantim: sql<number>`coalesce(sum(${deliveries.riderEarningSantim}), 0)::int`,
    })
    .from(deliveries)
    .innerJoin(riders, eq(riders.id, deliveries.riderId))
    .where(
      and(eq(deliveries.status, "delivered"), isNull(deliveries.payoutId)),
    )
    .groupBy(riders.id, riders.name, riders.type);
}

export async function createRiderPayout(
  riderId: string,
  periodStart: string,
  periodEnd: string,
  createdByUserId: string,
) {
  const db = getDb();
  const rows = await db
    .select({ id: deliveries.id, earning: deliveries.riderEarningSantim })
    .from(deliveries)
    .where(
      and(
        eq(deliveries.riderId, riderId),
        eq(deliveries.status, "delivered"),
        isNull(deliveries.payoutId),
      ),
    );

  if (rows.length === 0) throw new Error("NOTHING_TO_PAY");

  const amountSantim = rows.reduce((s, r) => s + r.earning, 0);

  return db.transaction(async (tx) => {
    const [payout] = await tx
      .insert(riderPayouts)
      .values({
        riderId,
        periodStart: new Date(periodStart),
        periodEnd: new Date(periodEnd),
        deliveriesCount: rows.length,
        amountSantim,
        status: "pending",
        note: `Created from admin by ${createdByUserId}`,
      })
      .returning();

    for (const d of rows) {
      await tx
        .update(deliveries)
        .set({ payoutId: payout!.id, updatedAt: new Date() })
        .where(eq(deliveries.id, d.id));
    }

    return payout!;
  });
}

export async function markPayoutPaid(payoutId: string, paidByUserId: string) {
  const [updated] = await getDb()
    .update(riderPayouts)
    .set({
      status: "paid",
      paidAt: new Date(),
      paidBy: paidByUserId,
      updatedAt: new Date(),
    })
    .where(eq(riderPayouts.id, payoutId))
    .returning();
  if (!updated) throw new Error("NOT_FOUND");
  return updated;
}

export async function listRecentPayouts(limit = 20) {
  return getDb()
    .select({
      payout: riderPayouts,
      riderName: riders.name,
    })
    .from(riderPayouts)
    .innerJoin(riders, eq(riders.id, riderPayouts.riderId))
    .orderBy(sql`${riderPayouts.createdAt} desc`)
    .limit(limit);
}