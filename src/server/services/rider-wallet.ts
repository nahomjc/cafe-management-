import "server-only";
import { and, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riderPayouts, riders } from "@/db/schema/delivery";
import { orders, payments } from "@/db/schema/orders";
import { resolveRiderCommissionPercent } from "@/server/services/rider-commission";
import { getProofSignedUrl } from "@/server/services/payments";

export async function getRiderWallet(riderId: string) {
  const db = getDb();
  const [rider] = await db
    .select()
    .from(riders)
    .where(eq(riders.id, riderId))
    .limit(1);
  if (!rider) throw new Error("NOT_FOUND");

  const commissionPercent = await resolveRiderCommissionPercent(rider);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [pendingRow] = await db
    .select({
      count: sql<number>`count(*)::int`,
      amountSantim: sql<number>`coalesce(sum(${deliveries.riderEarningSantim}), 0)::int`,
    })
    .from(deliveries)
    .where(
      and(
        eq(deliveries.riderId, riderId),
        eq(deliveries.status, "delivered"),
        isNull(deliveries.payoutId),
      ),
    );

  const [todayRow] = await db
    .select({
      amountSantim: sql<number>`coalesce(sum(${deliveries.riderEarningSantim}), 0)::int`,
    })
    .from(deliveries)
    .where(
      and(
        eq(deliveries.riderId, riderId),
        eq(deliveries.status, "delivered"),
        gte(deliveries.deliveredAt, startOfDay),
      ),
    );

  const [paidRow] = await db
    .select({
      amountSantim: sql<number>`coalesce(sum(${riderPayouts.amountSantim}), 0)::int`,
    })
    .from(riderPayouts)
    .where(
      and(eq(riderPayouts.riderId, riderId), eq(riderPayouts.status, "paid")),
    );

  const recentRows = await db
    .select({
      delivery: deliveries,
      order: orders,
      payment: payments,
    })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(eq(deliveries.riderId, riderId), eq(deliveries.status, "delivered")),
    )
    .orderBy(desc(deliveries.deliveredAt))
    .limit(25);

  const trips = await Promise.all(
    recentRows.map(async (r) => {
      const fee = r.delivery.deliveryFeeSantim;
      const earn = r.delivery.riderEarningSantim;
      const pct =
        r.delivery.riderCommissionPercentApplied != null
          ? Number(r.delivery.riderCommissionPercentApplied)
          : commissionPercent;
      return {
        deliveryId: r.delivery.id,
        orderNumber: r.order.orderNumber,
        deliveredAt: r.delivery.deliveredAt?.toISOString() ?? null,
        deliveryFeeSantim: fee,
        riderEarningSantim: earn,
        commissionPercent: pct,
        paymentMethod: r.payment.method,
        payoutStatus: r.delivery.payoutId ? "batched" : "pending",
        handoffProofUrl: r.delivery.handoffProofPhotoKey
          ? await getProofSignedUrl(r.delivery.handoffProofPhotoKey)
          : null,
        paymentProofUrl: r.payment.proofPhotoKey
          ? await getProofSignedUrl(r.payment.proofPhotoKey)
          : null,
      };
    }),
  );

  const payoutRows = await db
    .select()
    .from(riderPayouts)
    .where(eq(riderPayouts.riderId, riderId))
    .orderBy(desc(riderPayouts.createdAt))
    .limit(10);

  return {
    riderName: rider.name,
    commissionPercent,
    wallet: {
      pendingSantim: pendingRow?.amountSantim ?? 0,
      pendingDeliveries: pendingRow?.count ?? 0,
      todaySantim: todayRow?.amountSantim ?? 0,
      paidOutSantim: paidRow?.amountSantim ?? 0,
    },
    trips,
    payouts: payoutRows.map((p) => ({
      id: p.id,
      amountSantim: p.amountSantim,
      deliveriesCount: p.deliveriesCount,
      status: p.status,
      paidAt: p.paidAt?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
    })),
  };
}

export async function listRiderDeliveryProofsForAdmin(limit = 30) {
  const db = getDb();
  const rows = await db
    .select({
      delivery: deliveries,
      order: orders,
      payment: payments,
      riderName: riders.name,
    })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .innerJoin(riders, eq(riders.id, deliveries.riderId))
    .where(eq(deliveries.status, "delivered"))
    .orderBy(desc(deliveries.deliveredAt))
    .limit(limit);

  return Promise.all(
    rows.map(async (r) => ({
      deliveryId: r.delivery.id,
      orderNumber: r.order.orderNumber,
      riderName: r.riderName,
      deliveredAt: r.delivery.deliveredAt?.toISOString() ?? null,
      deliveryFeeSantim: r.delivery.deliveryFeeSantim,
      riderEarningSantim: r.delivery.riderEarningSantim,
      commissionPercent:
        r.delivery.riderCommissionPercentApplied != null
          ? Number(r.delivery.riderCommissionPercentApplied)
          : null,
      paymentMethod: r.payment.method,
      handoffProofUrl: r.delivery.handoffProofPhotoKey
        ? await getProofSignedUrl(r.delivery.handoffProofPhotoKey)
        : null,
      paymentProofUrl: r.payment.proofPhotoKey
        ? await getProofSignedUrl(r.payment.proofPhotoKey)
        : null,
    })),
  );
}