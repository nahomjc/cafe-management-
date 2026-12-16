import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, orderItems, orderStatusHistory } from "@/db/schema/orders";
import { deliveries, riders } from "@/db/schema/delivery";
import { jsonError, jsonOk } from "@/lib/api/response";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = await checkRateLimit(`track:${ip}`, 120, 60_000);
  if (!rl.allowed) {
    return jsonError("RATE_LIMIT", "Too many requests", 429);
  }

  const [order] = await getDb()
    .select()
    .from(orders)
    .where(eq(orders.publicToken, token))
    .limit(1);

  if (!order) {
    return jsonError("NOT_FOUND", "Order not found", 404);
  }

  const items = await getDb()
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const history = await getDb()
    .select()
    .from(orderStatusHistory)
    .where(eq(orderStatusHistory.orderId, order.id));

  let riderLive: {
    name: string;
    phone: string | null;
    lat?: number;
    lng?: number;
    heading: number | null;
    lastLocationAt: string | null;
  } | null = null;

  if (order.type === "delivery") {
    const [delivery] = await getDb()
      .select()
      .from(deliveries)
      .where(eq(deliveries.orderId, order.id))
      .limit(1);
    if (delivery?.riderId) {
      const [rider] = await getDb()
        .select()
        .from(riders)
        .where(eq(riders.id, delivery.riderId))
        .limit(1);
      if (rider) {
        riderLive = {
          name: rider.name.split(" ")[0] ?? rider.name,
          phone: rider.phone,
          heading: rider.lastHeading ? Number(rider.lastHeading) : null,
          lastLocationAt: rider.lastLocationAt?.toISOString() ?? null,
        };
        if (rider.lastLat && rider.lastLng) {
          riderLive.lat = Number(rider.lastLat);
          riderLive.lng = Number(rider.lastLng);
        }
      }
    }
  }

  return jsonOk({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    type: order.type,
    subtotalSantim: order.subtotalSantim,
    deliveryFeeSantim: order.deliveryFeeSantim,
    totalSantim: order.totalSantim,
    customerName: order.customerName,
    items,
    history,
    etaMinutes: 15,
    rider: riderLive,
    dest:
      order.type === "delivery"
        ? await getDb()
            .select({
              lat: deliveries.destLat,
              lng: deliveries.destLng,
              landmark: deliveries.landmarkNote,
            })
            .from(deliveries)
            .where(eq(deliveries.orderId, order.id))
            .limit(1)
            .then((r) =>
              r[0]
                ? {
                    lat: Number(r[0].lat),
                    lng: Number(r[0].lng),
                    landmark: r[0].landmark,
                  }
                : null,
            )
        : null,
  });
}

export const dynamic = "force-dynamic";