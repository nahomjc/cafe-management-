import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries } from "@/db/schema/delivery";
import { orders, payments } from "@/db/schema/orders";
import { jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  const rows = await getDb()
    .select({
      delivery: deliveries,
      order: orders,
      payment: payments,
    })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(
        eq(deliveries.riderId, rider.id),
        inArray(deliveries.status, ["assigned", "picked_up"]),
      ),
    );

  const mapRow = (r: (typeof rows)[number]) => ({
    deliveryId: r.delivery.id,
    status: r.delivery.status,
    orderNumber: r.order.orderNumber,
    landmark: r.delivery.landmarkNote,
    addressLabel: r.delivery.addressLabel,
    totalSantim: r.order.totalSantim,
    paymentIntent: r.payment.intentMethod,
    riderEarningSantim: r.delivery.riderEarningSantim,
    deliveryFeeSantim: r.delivery.deliveryFeeSantim,
    destLat: Number(r.delivery.destLat),
    destLng: Number(r.delivery.destLng),
  });

  return jsonOk({
    active: rows.map(mapRow),
  });
}