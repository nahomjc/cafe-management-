import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  orders,
  orderItems,
  orderStatusHistory,
  payments,
} from "@/db/schema/orders";
import { deliveries } from "@/db/schema/delivery";
import { customers } from "@/db/schema/identity";
import {
  assertTransition,
  roleMayTransition,
  type OrderStatus,
} from "@/lib/orders/state-machine";
import { createPublicOrderToken } from "@/lib/tokens";
import { normalizeEthiopianPhone } from "@/lib/phone";
import { isValidCoord } from "@/lib/geo";
import { getSetting } from "@/lib/settings/get-setting";
import { priceCart, type CartLineInput } from "@/server/services/pricing";
import { quoteDelivery } from "@/server/services/zones";
import { deductStockForOrder, reverseStockForOrder } from "@/server/services/stock";
import { maybeStartDispatch } from "@/server/services/dispatch";
import { notifyStaffNewOrder } from "@/server/telegram/staff-orders";
import { getSmsProvider } from "@/server/sms";
import type { StaffRole } from "@/lib/auth/permissions";

export type CheckoutInput = {
  type: "dine_in" | "takeaway" | "delivery";
  customerName: string;
  customerPhone: string;
  /** When set (logged-in customer), links order and skips guest customer create. */
  loggedInCustomerId?: string;
  tableNumber?: string;
  notes?: string;
  paymentIntent: "cash" | "telebirr" | "cbe";
  lines: CartLineInput[];
  idempotencyKey?: string;
  dispatchPreference?: "cafe_first" | "partner_only";
  delivery?: {
    lat: number;
    lng: number;
    landmarkNote: string;
    addressLabel?: string;
  };
};

export async function createWebOrder(input: CheckoutInput) {
  const phone = normalizeEthiopianPhone(input.customerPhone);
  if (!phone) throw new Error("PHONE_INVALID");

  if (await getSetting("ordering_paused")) {
    throw new Error("ORDERING_PAUSED");
  }

  const dispatchPreference = input.dispatchPreference ?? "cafe_first";
  if (
    dispatchPreference === "partner_only" &&
    !(await getSetting("partner_couriers_enabled"))
  ) {
    throw new Error("PARTNER_DISABLED");
  }

  if (input.idempotencyKey) {
    const [existing] = await getDb()
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (existing) {
      return { orderNumber: existing.orderNumber, token: existing.publicToken };
    }
  }

  const { lines, subtotalSantim } = await priceCart(input.lines);
  let deliveryFeeSantim = 0;
  let zoneSnapshot: Awaited<ReturnType<typeof quoteDelivery>>["zone"];

  if (input.type === "delivery") {
    if (!input.delivery || !isValidCoord(input.delivery.lat, input.delivery.lng)) {
      throw new Error("DELIVERY_LOCATION_INVALID");
    }
    const quote = await quoteDelivery(input.delivery.lat, input.delivery.lng);
    if (!quote.deliverable || !quote.zone) throw new Error("DELIVERY_OUT_OF_RANGE");
    deliveryFeeSantim = quote.zone.feeSantim;
    zoneSnapshot = quote.zone;
  }

  const minOrder = await getSetting("min_order_santim");
  const totalSantim = subtotalSantim + deliveryFeeSantim;
  if (totalSantim < minOrder) throw new Error("MIN_ORDER");

  const token = createPublicOrderToken();
  const autoAccept = await getSetting("auto_accept_orders");
  const initialStatus: OrderStatus = autoAccept ? "accepted" : "pending";

  const db = getDb();
  const result = await db.transaction(async (tx) => {
    let customerId: string | null = input.loggedInCustomerId ?? null;
    if (customerId) {
      const [loggedIn] = await tx
        .select({ id: customers.id, phone: customers.phone })
        .from(customers)
        .where(eq(customers.id, customerId))
        .limit(1);
      if (!loggedIn || loggedIn.phone !== phone) {
        throw new Error("CUSTOMER_SESSION_MISMATCH");
      }
    } else {
      const [cust] = await tx
        .select()
        .from(customers)
        .where(eq(customers.phone, phone))
        .limit(1);
      if (cust) {
        customerId = cust.id;
      } else {
        const [ins] = await tx
          .insert(customers)
          .values({ name: input.customerName, phone })
          .returning({ id: customers.id });
        customerId = ins?.id ?? null;
      }
    }

    const [order] = await tx
      .insert(orders)
      .values({
        publicToken: token,
        idempotencyKey: input.idempotencyKey ?? null,
        source: "web",
        type: input.type,
        status: initialStatus,
        customerId,
        customerName: input.customerName,
        customerPhone: phone,
        tableNumber: input.tableNumber ?? null,
        notes: input.notes ?? null,
        subtotalSantim,
        deliveryFeeSantim,
        discountSantim: 0,
        totalSantim,
        acceptedAt: autoAccept ? new Date() : null,
      })
      .returning();

    if (!order) throw new Error("ORDER_CREATE_FAILED");

    for (const line of lines) {
      await tx.insert(orderItems).values({
        orderId: order.id,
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
      orderId: order.id,
      method: input.paymentIntent,
      intentMethod: input.paymentIntent,
      status: "unpaid",
      amountDueSantim: totalSantim,
    });

    if (input.type === "delivery" && zoneSnapshot) {
      await tx.insert(deliveries).values({
        orderId: order.id,
        status: "awaiting_dispatch",
        dispatchPreference,
        destLat: String(input.delivery!.lat),
        destLng: String(input.delivery!.lng),
        landmarkNote: input.delivery!.landmarkNote,
        addressLabel: input.delivery!.addressLabel ?? null,
        distanceKm: String(zoneSnapshot.distanceKm),
        zoneId: zoneSnapshot.zoneId,
        deliveryFeeSantim,
        riderEarningSantim: zoneSnapshot.riderEarningSantim,
      });
    }

    await tx.insert(orderStatusHistory).values({
      orderId: order.id,
      fromStatus: null,
      toStatus: initialStatus,
      actorType: "customer",
      note: "Order placed",
    });

    if (initialStatus === "accepted") {
      await deductStockForOrder(order.id, tx);
    }

    return order;
  });

  await notifyStaffNewOrder(result.id);

  if (await getSetting("sms_enabled")) {
    await getSmsProvider().send({
      to: phone,
      body: `Order #${result.orderNumber} received. Track: ${process.env.NEXT_PUBLIC_APP_URL}/track/${token}`,
    });
  }

  return { orderNumber: result.orderNumber, token };
}

export async function transitionOrder(
  orderId: string,
  to: OrderStatus,
  actor: { type: string; id?: string; role?: StaffRole; note?: string },
) {
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) throw new Error("NOT_FOUND");
  assertTransition(order.status, to);
  if (
    actor.role &&
    !roleMayTransition(actor.role, order.status, to)
  ) {
    throw new Error("FORBIDDEN_TRANSITION");
  }

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({
        status: to,
        updatedAt: new Date(),
        acceptedAt: to === "accepted" ? new Date() : order.acceptedAt,
        readyAt: to === "ready" ? new Date() : order.readyAt,
        completedAt: to === "completed" ? new Date() : order.completedAt,
        cancelledAt:
          to === "cancelled" ? new Date() : order.cancelledAt,
      })
      .where(eq(orders.id, orderId));

    await tx.insert(orderStatusHistory).values({
      orderId,
      fromStatus: order.status,
      toStatus: to,
      actorType: actor.type,
      actorId: actor.id ?? null,
      note: actor.note,
    });

    if (to === "accepted" && !order.stockDeductedAt) {
      await deductStockForOrder(orderId, tx);
    }
    if (
      (to === "cancelled" || to === "rejected") &&
      order.stockDeductedAt
    ) {
      await reverseStockForOrder(orderId, tx);
    }
  });

  if (to === "accepted" || to === "ready") {
    await maybeStartDispatch(orderId);
  }
}