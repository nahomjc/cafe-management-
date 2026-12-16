import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { deliveries, riderLocations, riders } from "@/db/schema/delivery";
import { isValidCoord } from "@/lib/geo";

export type LocationSource = "telegram" | "traccar";

export type RecordLocationInput = {
  riderId: string;
  lat: number;
  lng: number;
  heading?: number | null;
  accuracyM?: number | null;
  speedMps?: number | null;
  source: LocationSource;
  recordedAt: Date;
};

function haversineM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function recordLocation(
  input: RecordLocationInput,
): Promise<{ stored: boolean }> {
  if (!isValidCoord(input.lat, input.lng)) {
    throw new Error("COORD_INVALID");
  }
  const recordedAt =
    input.recordedAt.getTime() > Date.now()
      ? new Date()
      : input.recordedAt;

  const db = getDb();
  const [rider] = await db
    .select()
    .from(riders)
    .where(eq(riders.id, input.riderId))
    .limit(1);
  if (!rider) throw new Error("RIDER_NOT_FOUND");

  if (rider.lastLocationAt && recordedAt < rider.lastLocationAt) {
    return { stored: false };
  }

  if (
    rider.lastLat &&
    rider.lastLng &&
    rider.lastLocationAt &&
    recordedAt.getTime() - rider.lastLocationAt.getTime() < 5000
  ) {
    const dist = haversineM(
      Number(rider.lastLat),
      Number(rider.lastLng),
      input.lat,
      input.lng,
    );
    if (dist < 5) return { stored: false };
  }

  const [activeDelivery] = await db
    .select({ id: deliveries.id })
    .from(deliveries)
    .where(
      and(
        eq(deliveries.riderId, input.riderId),
        inArray(deliveries.status, ["assigned", "picked_up"]),
      ),
    )
    .limit(1);

  await db.transaction(async (tx) => {
    await tx.insert(riderLocations).values({
      riderId: input.riderId,
      deliveryId: activeDelivery?.id ?? null,
      lat: String(input.lat),
      lng: String(input.lng),
      heading:
        input.heading != null ? String(input.heading) : null,
      accuracyM:
        input.accuracyM != null ? String(input.accuracyM) : null,
      speedMps:
        input.speedMps != null ? String(input.speedMps) : null,
      source: input.source,
      recordedAt,
    });

    await tx
      .update(riders)
      .set({
        lastLat: String(input.lat),
        lastLng: String(input.lng),
        lastHeading:
          input.heading != null ? String(input.heading) : rider.lastHeading,
        lastLocationAt: recordedAt,
        lastLocationSource: input.source,
        lastSeenAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(riders.id, input.riderId));
  });

  return { stored: true };
}

export async function cleanupOldLocations(retentionDays: number): Promise<number> {
  const cutoff = new Date(Date.now() - retentionDays * 86400_000);
  const db = getDb();
  const result = await db.execute(sql`
    WITH del AS (
      DELETE FROM rider_locations
      WHERE recorded_at < ${cutoff.toISOString()}::timestamptz
      RETURNING 1
    )
    SELECT count(*)::int AS n FROM del
  `);
  const row = result[0] as { n?: number } | undefined;
  return Number(row?.n ?? 0);
}