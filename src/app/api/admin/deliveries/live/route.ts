import { eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riders } from "@/db/schema/delivery";
import { orders } from "@/db/schema/orders";
import { requireRole } from "@/lib/auth/session";
import { getSetting } from "@/lib/settings/get-setting";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireRole(["owner", "cashier"], "/admin/deliveries");
  const cafeLat = await getSetting("cafe_lat");
  const cafeLng = await getSetting("cafe_lng");

  const rows = await getDb()
    .select({
      delivery: deliveries,
      orderNumber: orders.orderNumber,
      orderStatus: orders.status,
      riderName: riders.name,
      riderLat: riders.lastLat,
      riderLng: riders.lastLng,
      riderHeading: riders.lastHeading,
    })
    .from(deliveries)
    .innerJoin(orders, eq(orders.id, deliveries.orderId))
    .leftJoin(riders, eq(riders.id, deliveries.riderId))
    .where(
      inArray(deliveries.status, [
        "offered",
        "assigned",
        "picked_up",
      ]),
    );

  return Response.json({
    cafe: { lat: Number(cafeLat), lng: Number(cafeLng) },
    deliveries: rows.map((r) => ({
      id: r.delivery.id,
      status: r.delivery.status,
      orderNumber: r.orderNumber,
      orderStatus: r.orderStatus,
      landmark: r.delivery.landmarkNote,
      destLat: Number(r.delivery.destLat),
      destLng: Number(r.delivery.destLng),
      riderName: r.riderName,
      rider:
        r.riderLat && r.riderLng
          ? {
              lat: Number(r.riderLat),
              lng: Number(r.riderLng),
              heading: r.riderHeading ? Number(r.riderHeading) : null,
            }
          : null,
    })),
  });
}