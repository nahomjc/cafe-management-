import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveryZones } from "@/db/schema/delivery";
import { haversineKm } from "@/lib/geo";
import { getSetting } from "@/lib/settings/get-setting";

export type ZoneMatch = {
  zoneId: string;
  zoneName: string;
  distanceKm: number;
  feeSantim: number;
  riderEarningSantim: number;
};

export async function quoteDelivery(
  destLat: number,
  destLng: number,
): Promise<{ deliverable: boolean; zone?: ZoneMatch }> {
  const cafeLat = await getSetting("cafe_lat");
  const cafeLng = await getSetting("cafe_lng");
  const roadFactor = await getSetting("road_factor");
  const maxKm = await getSetting("max_delivery_km");

  const lineKm = haversineKm(cafeLat, cafeLng, destLat, destLng);
  const distanceKm = Math.round(lineKm * roadFactor * 100) / 100;

  if (distanceKm > maxKm) {
    return { deliverable: false };
  }

  const zones = await getDb()
    .select()
    .from(deliveryZones)
    .where(eq(deliveryZones.isActive, true))
    .orderBy(deliveryZones.sortOrder);

  for (const z of zones) {
    const min = Number(z.minKm);
    const max = Number(z.maxKm);
    if (distanceKm >= min && distanceKm < max) {
      return {
        deliverable: true,
        zone: {
          zoneId: z.id,
          zoneName: z.name,
          distanceKm,
          feeSantim: z.feeSantim,
          riderEarningSantim: z.riderEarningSantim,
        },
      };
    }
  }

  return { deliverable: false };
}

export async function listActiveZones() {
  return getDb()
    .select()
    .from(deliveryZones)
    .where(and(eq(deliveryZones.isActive, true)));
}