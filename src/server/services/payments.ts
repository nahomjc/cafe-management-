import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, payments } from "@/db/schema/orders";
import { deliveries as deliveriesTable } from "@/db/schema/delivery";
import { transitionOrder } from "@/server/services/orders";
import { getStorage } from "@/server/storage";

import { PaymentProofRequiredError } from "@/lib/payments/errors";

export { PaymentProofRequiredError };

export async function assertCanMarkDelivered(orderId: string): Promise<void> {
  const db = getDb();
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .limit(1);
  if (!payment) return;

  const [delivery] = await db
    .select()
    .from(deliveriesTable)
    .where(eq(deliveriesTable.orderId, orderId))
    .limit(1);

  const isDelivery = Boolean(delivery);
  const method = payment.method;
  if (
    isDelivery &&
    (method === "telebirr" || method === "cbe") &&
    !payment.proofPhotoKey &&
    payment.status !== "verified"
  ) {
    throw new PaymentProofRequiredError();
  }
}

export async function attachPaymentProof(
  orderId: string,
  proofPhotoKey: string,
  uploadedByUserId: string,
): Promise<void> {
  const db = getDb();
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .limit(1);
  if (!payment) throw new Error("NOT_FOUND");
  if (payment.method === "cash") throw new Error("INVALID_METHOD");

  await db
    .update(payments)
    .set({
      proofPhotoKey,
      proofUploadedAt: new Date(),
      status: "pending_verification",
      collectedByUserId: uploadedByUserId,
      updatedAt: new Date(),
    })
    .where(eq(payments.orderId, orderId));
}

export async function verifyTransferPayment(
  orderId: string,
  verifiedByUserId: string,
): Promise<void> {
  await getDb()
    .update(payments)
    .set({
      status: "verified",
      verifiedBy: verifiedByUserId,
      verifiedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(payments.orderId, orderId));
}

export async function rejectTransferPayment(
  orderId: string,
  verifiedByUserId: string,
  reason: string,
): Promise<void> {
  await getDb()
    .update(payments)
    .set({
      status: "rejected",
      verifiedBy: verifiedByUserId,
      verifiedAt: new Date(),
      rejectionReason: reason,
      updatedAt: new Date(),
    })
    .where(eq(payments.orderId, orderId));
}

export async function listPendingTransferPayments() {
  return getDb()
    .select({
      payment: payments,
      order: orders,
    })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(
      and(
        inArray(payments.method, ["telebirr", "cbe"]),
        eq(payments.status, "pending_verification"),
      ),
    )
    .orderBy(desc(payments.proofUploadedAt));
}

export async function getProofSignedUrl(
  proofPhotoKey: string,
): Promise<string> {
  return getStorage().getSignedUrl(proofPhotoKey, 3600);
}

export async function completeDeliveryPayment(
  orderId: string,
  method: "cash" | "telebirr" | "cbe",
  collectedAmountSantim?: number,
  proofPhotoKey?: string,
): Promise<void> {
  const db = getDb();
  const [delivery] = await db
    .select()
    .from(deliveriesTable)
    .where(eq(deliveriesTable.orderId, orderId))
    .limit(1);

  const updates: Partial<typeof payments.$inferInsert> = {
    method,
    updatedAt: new Date(),
  };

  if (method === "cash") {
    updates.status = "collected";
    updates.collectedAmountSantim = collectedAmountSantim;
    updates.collectedAt = new Date();
  } else if (proofPhotoKey) {
    updates.proofPhotoKey = proofPhotoKey;
    updates.status = "pending_verification";
    updates.proofUploadedAt = new Date();
  }

  await db.update(payments).set(updates).where(eq(payments.orderId, orderId));

  if (delivery && (method === "telebirr" || method === "cbe")) {
    await assertCanMarkDelivered(orderId);
  }
}

/** Staff completes a dine-in/takeaway/delivery order with payment (shared with rider flow). */
export async function staffCompleteOrderPayment(
  orderId: string,
  input: {
    method: "cash" | "telebirr" | "cbe";
    collectedAmountSantim?: number;
    proofPhotoKey?: string;
    userId: string;
  },
): Promise<void> {
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) throw new Error("NOT_FOUND");

  const [delivery] = await db
    .select()
    .from(deliveriesTable)
    .where(eq(deliveriesTable.orderId, orderId))
    .limit(1);

  if (delivery) {
    await completeDeliveryPayment(
      orderId,
      input.method,
      input.collectedAmountSantim,
      input.proofPhotoKey,
    );
    await assertCanMarkDelivered(orderId);
    if (delivery.status === "picked_up" || delivery.status === "assigned") {
      await db
        .update(deliveriesTable)
        .set({
          status: "delivered",
          deliveredAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(deliveriesTable.id, delivery.id));
    }
  } else {
    const updates: Partial<typeof payments.$inferInsert> = {
      method: input.method,
      collectedByUserId: input.userId,
      updatedAt: new Date(),
    };
    if (input.method === "cash") {
      updates.status = "collected";
      updates.collectedAmountSantim =
        input.collectedAmountSantim ?? order.totalSantim;
      updates.collectedAt = new Date();
    } else if (input.proofPhotoKey) {
      updates.proofPhotoKey = input.proofPhotoKey;
      updates.status = "pending_verification";
      updates.proofUploadedAt = new Date();
    } else {
      throw new PaymentProofRequiredError();
    }
    await db.update(payments).set(updates).where(eq(payments.orderId, orderId));
  }

  if (order.status !== "completed") {
    await transitionOrder(orderId, "completed", {
      type: "user",
      id: input.userId,
      role: "cashier",
    });
  }
}