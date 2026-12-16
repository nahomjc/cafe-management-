/**
 * Point delivery at Summit / Summit Condominium and widen zones.
 * Run: pnpm exec tsx scripts/ensure-summit-delivery.ts
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { scriptDb } from "./lib/db";
import { deliveryZones } from "../src/db/schema/delivery";
import { settings } from "../src/db/schema/misc";
import {
  CAFE_ORIGIN_LAT,
  CAFE_ORIGIN_LNG,
  DEFAULT_MAX_DELIVERY_KM,
} from "../src/lib/geo/cafe-origin";

const zoneRows = [
  { name: "Summit core", minKm: "0", maxKm: "2.5", feeSantim: 2500, riderEarningSantim: 1800, sortOrder: 0 },
  { name: "Summit & CMC", minKm: "2.5", maxKm: "5", feeSantim: 4000, riderEarningSantim: 2800, sortOrder: 1 },
  { name: "Summit extended", minKm: "5", maxKm: "9", feeSantim: 6500, riderEarningSantim: 4500, sortOrder: 2 },
];

async function main() {
  const { db, sql: pg } = scriptDb();

  for (const [key, value] of Object.entries({
    cafe_lat: CAFE_ORIGIN_LAT,
    cafe_lng: CAFE_ORIGIN_LNG,
    cafe_landmark: "Barachiel Cafe",
    max_delivery_km: DEFAULT_MAX_DELIVERY_KM,
  })) {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() },
      });
  }

  for (const z of zoneRows) {
    const [existing] = await db
      .select({ id: deliveryZones.id })
      .from(deliveryZones)
      .where(eq(deliveryZones.name, z.name))
      .limit(1);
    if (existing) {
      await db
        .update(deliveryZones)
        .set({
          minKm: z.minKm,
          maxKm: z.maxKm,
          feeSantim: z.feeSantim,
          riderEarningSantim: z.riderEarningSantim,
          sortOrder: z.sortOrder,
          isActive: true,
          isExample: false,
          updatedAt: new Date(),
        })
        .where(eq(deliveryZones.id, existing.id));
    } else {
      await db.insert(deliveryZones).values({
        name: z.name,
        minKm: z.minKm,
        maxKm: z.maxKm,
        feeSantim: z.feeSantim,
        riderEarningSantim: z.riderEarningSantim,
        sortOrder: z.sortOrder,
        isActive: true,
        isExample: false,
      });
    }
  }

  console.log("Updated cafe origin + max_delivery_km + Summit delivery zones.");
  await pg.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});