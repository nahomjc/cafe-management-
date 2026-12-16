import "server-only";
import { and, eq, gt, gte, inArray, isNull, lt, lte, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  deliveries,
  deliveryOffers,
  riders,
} from "@/db/schema/delivery";
import { orders, payments } from "@/db/schema/orders";
import { getSetting } from "@/lib/settings/get-setting";
import { getTelegramClient } from "@/server/telegram";
import { transitionOrder } from "@/server/services/orders";
import {
  assertCanMarkDelivered,
  completeDeliveryPayment,
} from "@/server/services/payments";

export async function maybeStartDispatch(orderId: string): Promise<void> {
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order || order.type !== "delivery") return;

  const dispatchOn = await getSetting("dispatch_on");
  const statusOk =
    (dispatchOn === "accepted" && order.status === "accepted") ||
    (dispatchOn === "ready" && order.status === "ready");
  if (!statusOk) return;

  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.orderId, orderId))
    .limit(1);
  if (!delivery || delivery.status !== "awaiting_dispatch") return;

  await startDispatchOffers(delivery.id);
}

async function listTier1Riders() {
  const staleMin = await getSetting("rider_stale_minutes");
  const cutoff = new Date(Date.now() - staleMin * 60_000);
  return getDb()
    .select()
    .from(riders)
    .where(
      and(
        eq(riders.type, "cafe_bike"),
        eq(riders.isActive, true),
        eq(riders.presence, "available"),
        or(isNull(riders.lastSeenAt), gte(riders.lastSeenAt, cutoff)),
      ),
    );
}

async function listTier2PartnerRiders() {
  const staleMin = await getSetting("rider_stale_minutes");
  const cutoff = new Date(Date.now() - staleMin * 60_000);
  return getDb()
    .select()
    .from(riders)
    .where(
      and(
        eq(riders.type, "partner"),
        eq(riders.isActive, true),
        eq(riders.presence, "available"),
        or(isNull(riders.lastSeenAt), gte(riders.lastSeenAt, cutoff)),
      ),
    );
}

export async function startTier2Offers(deliveryId: string): Promise<void> {
  const enabled = await getSetting("partner_couriers_enabled");
  if (!enabled) {
    await notifyManualAssignment(deliveryId);
    return;
  }

  const partnerRiders = await listTier2PartnerRiders();
  const db = getDb();
  const timeoutSec = await getSetting("offer_timeout_seconds");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + timeoutSec * 1000);

  if (partnerRiders.length === 0) {
    await notifyManualAssignment(deliveryId);
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(deliveries)
      .set({
        status: "offered",
        offeredAt: now,
        tier: 2,
        escalatedAt: now,
        updatedAt: now,
      })
      .where(eq(deliveries.id, deliveryId));

    for (const rider of partnerRiders) {
      await tx
        .insert(deliveryOffers)
        .values({
          deliveryId,
          riderId: rider.id,
          tier: 2,
          status: "pending",
          offeredAt: now,
          expiresAt,
        })
        .onConflictDoNothing();
    }
  });

  const [row] = await db
    .select({ orderNumber: orders.orderNumber })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .where(eq(deliveries.id, deliveryId))
    .limit(1);

  try {
    await getTelegramClient().sendMessage({
      chatId: "staff",
      text: `🔄 Order #${row?.orderNumber ?? "?"} escalated to partner riders`,
    });
  } catch {
    /* ignore */
  }
}

export async function startDispatchOffers(deliveryId: string): Promise<void> {
  const db = getDb();
  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (!delivery) return;

  if (delivery.dispatchPreference === "partner_only") {
    await startTier2Offers(deliveryId);
    return;
  }

  const timeoutSec = await getSetting("offer_timeout_seconds");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + timeoutSec * 1000);

  const cafeRiders = await listTier1Riders();
  if (cafeRiders.length === 0) {
    await db
      .update(deliveries)
      .set({ status: "offered", offeredAt: now, updatedAt: now })
      .where(eq(deliveries.id, deliveryId));
    await escalateAfterTier1Failure(deliveryId);
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(deliveries)
      .set({ status: "offered", offeredAt: now, updatedAt: now })
      .where(eq(deliveries.id, deliveryId));

    for (const rider of cafeRiders) {
      await tx
        .insert(deliveryOffers)
        .values({
          deliveryId,
          riderId: rider.id,
          tier: 1,
          status: "pending",
          offeredAt: now,
          expiresAt,
        })
        .onConflictDoNothing();
    }
  });

  try {
    await getTelegramClient().sendMessage({
      chatId: "riders",
      text: `📦 New delivery offer (${cafeRiders.length} riders notified)`,
    });
  } catch {
    /* ignore */
  }
}

async function escalateAfterTier1Failure(deliveryId: string) {
  const enabled = await getSetting("partner_couriers_enabled");
  if (enabled) {
    await startTier2Offers(deliveryId);
  } else {
    await notifyManualAssignment(deliveryId);
  }
}

async function notifyManualAssignment(deliveryId: string) {
  const db = getDb();
  const [row] = await db
    .select({ orderNumber: orders.orderNumber })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (!row) return;
  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (delivery?.escalatedAt) return;
  await db
    .update(deliveries)
    .set({ escalatedAt: new Date() })
    .where(eq(deliveries.id, deliveryId));
  try {
    await getTelegramClient().sendMessage({
      chatId: "staff",
      text: `⚠️ No rider accepted order #${row.orderNumber} — assign manually`,
    });
  } catch {
    /* ignore */
  }
}

export async function escalateDueOffers(): Promise<void> {
  const db = getDb();
  const now = new Date();

  const expired = await db
    .select()
    .from(deliveryOffers)
    .where(
      and(
        eq(deliveryOffers.status, "pending"),
        lte(deliveryOffers.expiresAt, now),
      ),
    );

  for (const offer of expired) {
    await db
      .update(deliveryOffers)
      .set({ status: "expired", respondedAt: now })
      .where(eq(deliveryOffers.id, offer.id));
  }

  const awaiting = await db
    .select()
    .from(deliveries)
    .where(
      and(
        inArray(deliveries.status, ["offered", "awaiting_dispatch"]),
        isNull(deliveries.riderId),
      ),
    );

  for (const d of awaiting) {
    const pending = await db
      .select()
      .from(deliveryOffers)
      .where(
        and(
          eq(deliveryOffers.deliveryId, d.id),
          eq(deliveryOffers.status, "pending"),
        ),
      );
    if (pending.length > 0) continue;

    const anyAccepted = await db
      .select()
      .from(deliveryOffers)
      .where(
        and(
          eq(deliveryOffers.deliveryId, d.id),
          eq(deliveryOffers.status, "accepted"),
        ),
      )
      .limit(1);
    if (anyAccepted.length > 0) continue;

    if (d.status !== "offered") continue;

    if (d.tier === 1) {
      const [tier2] = await db
        .select({ id: deliveryOffers.id })
        .from(deliveryOffers)
        .where(
          and(
            eq(deliveryOffers.deliveryId, d.id),
            eq(deliveryOffers.tier, 2),
          ),
        )
        .limit(1);
      if (!tier2) {
        await escalateAfterTier1Failure(d.id);
        continue;
      }
    }

    if (!d.escalatedAt) {
      await notifyManualAssignment(d.id);
    }
  }
}

export async function acceptDeliveryOffer(
  offerId: string,
  riderId: string,
): Promise<void> {
  const db = getDb();
  const now = new Date();

  await db.transaction(async (tx) => {
    const [offer] = await tx
      .select()
      .from(deliveryOffers)
      .where(eq(deliveryOffers.id, offerId));
    if (!offer || offer.riderId !== riderId) throw new Error("NOT_FOUND");
    if (offer.status !== "pending") throw new Error("OFFER_NOT_PENDING");
    if (offer.expiresAt < now) throw new Error("OFFER_EXPIRED");

    const [delivery] = await tx
      .select()
      .from(deliveries)
      .where(eq(deliveries.id, offer.deliveryId));
    if (!delivery) throw new Error("DELIVERY_NOT_FOUND");
    if (delivery.riderId) throw new Error("ALREADY_ASSIGNED");

    await tx
      .update(deliveryOffers)
      .set({ status: "accepted", respondedAt: now })
      .where(eq(deliveryOffers.id, offerId));

    await tx
      .update(deliveryOffers)
      .set({ status: "withdrawn", respondedAt: now })
      .where(
        and(
          eq(deliveryOffers.deliveryId, offer.deliveryId),
          eq(deliveryOffers.status, "pending"),
        ),
      );

    await tx
      .update(deliveries)
      .set({
        status: "assigned",
        riderId,
        assignedAt: now,
        updatedAt: now,
      })
      .where(eq(deliveries.id, offer.deliveryId));

    await tx
      .update(riders)
      .set({ presence: "on_delivery", updatedAt: now })
      .where(eq(riders.id, riderId));
  });
}

export async function declineDeliveryOffer(
  offerId: string,
  riderId: string,
): Promise<void> {
  const db = getDb();
  const [offer] = await db
    .select()
    .from(deliveryOffers)
    .where(eq(deliveryOffers.id, offerId))
    .limit(1);
  if (!offer || offer.riderId !== riderId) throw new Error("NOT_FOUND");
  if (offer.status !== "pending") return;
  await db
    .update(deliveryOffers)
    .set({ status: "declined", respondedAt: new Date() })
    .where(eq(deliveryOffers.id, offerId));
}

export async function riderMarkPickedUp(
  deliveryId: string,
  riderId: string,
): Promise<void> {
  const db = getDb();
  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (!delivery || delivery.riderId !== riderId) throw new Error("NOT_FOUND");
  if (delivery.status !== "assigned") throw new Error("INVALID_STATE");

  const now = new Date();
  await db
    .update(deliveries)
    .set({ status: "picked_up", pickedUpAt: now, updatedAt: now })
    .where(eq(deliveries.id, deliveryId));

  await transitionOrder(delivery.orderId, "out_for_delivery", {
    type: "rider",
    id: riderId,
  });
}

export async function riderMarkDelivered(
  deliveryId: string,
  riderId: string,
  input: {
    method: "cash" | "telebirr" | "cbe";
    collectedAmountSantim?: number;
    handoffProofPhotoKey: string;
    proofPhotoKey?: string;
  },
): Promise<void> {
  const db = getDb();
  const [delivery] = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (!delivery || delivery.riderId !== riderId) throw new Error("NOT_FOUND");
  if (delivery.status !== "picked_up") throw new Error("INVALID_STATE");
  if (!input.handoffProofPhotoKey?.trim()) {
    throw new Error("HANDOFF_PROOF_REQUIRED");
  }
  if (
    (input.method === "telebirr" || input.method === "cbe") &&
    !input.proofPhotoKey
  ) {
    throw new Error("PAYMENT_PROOF_REQUIRED");
  }

  const [riderRow] = await db
    .select()
    .from(riders)
    .where(eq(riders.id, riderId))
    .limit(1);
  const { resolveRiderCommissionPercent } = await import(
    "@/server/services/rider-commission"
  );
  const commissionApplied =
    riderRow != null ? await resolveRiderCommissionPercent(riderRow) : null;

  await completeDeliveryPayment(
    delivery.orderId,
    input.method,
    input.collectedAmountSantim,
    input.proofPhotoKey,
  );

  if (input.method === "telebirr" || input.method === "cbe") {
    await assertCanMarkDelivered(delivery.orderId);
  }

  const now = new Date();
  await db
    .update(deliveries)
    .set({
      status: "delivered",
      deliveredAt: now,
      handoffProofPhotoKey: input.handoffProofPhotoKey,
      riderCommissionPercentApplied:
        commissionApplied != null ? String(commissionApplied) : null,
      updatedAt: now,
    })
    .where(eq(deliveries.id, deliveryId));

  await transitionOrder(delivery.orderId, "completed", {
    type: "rider",
    id: riderId,
  });

  await db
    .update(riders)
    .set({ presence: "available", updatedAt: now })
    .where(eq(riders.id, riderId));
}

export async function setRiderPresence(
  riderId: string,
  presence: "offline" | "available",
): Promise<void> {
  await getDb()
    .update(riders)
    .set({ presence, lastSeenAt: new Date(), updatedAt: new Date() })
    .where(eq(riders.id, riderId));
}

export async function markStaleRidersOffline(): Promise<number> {
  const staleMin = await getSetting("rider_stale_minutes");
  const cutoff = new Date(Date.now() - staleMin * 60_000);
  const db = getDb();
  const updated = await db
    .update(riders)
    .set({ presence: "offline", updatedAt: new Date() })
    .where(
      and(
        eq(riders.presence, "available"),
        lt(riders.lastSeenAt, cutoff),
      ),
    )
    .returning({ id: riders.id });
  return updated.length;
}

export async function listOpenOffersForRider(riderId: string) {
  const db = getDb();
  const now = new Date();
  const rows = await db
    .select({
      offer: deliveryOffers,
      delivery: deliveries,
      order: orders,
      payment: payments,
    })
    .from(deliveryOffers)
    .innerJoin(deliveries, eq(deliveries.id, deliveryOffers.deliveryId))
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(
        eq(deliveryOffers.riderId, riderId),
        eq(deliveryOffers.status, "pending"),
        gt(deliveryOffers.expiresAt, now),
      ),
    );

  return rows.map((r) => ({
    offerId: r.offer.id,
    expiresAt: r.offer.expiresAt,
    orderNumber: r.order.orderNumber,
    landmark: r.delivery.landmarkNote,
    addressLabel: r.delivery.addressLabel,
    destLat: Number(r.delivery.destLat),
    destLng: Number(r.delivery.destLng),
    deliveryFeeSantim: r.delivery.deliveryFeeSantim,
    riderEarningSantim: r.delivery.riderEarningSantim,
    distanceKm: r.delivery.distanceKm,
    paymentIntent: r.payment.intentMethod,
    totalSantim: r.order.totalSantim,
  }));
}