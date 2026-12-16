import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { scriptDb } from "./lib/db";
import { users } from "../src/db/schema/identity";
import { expenseCategories } from "../src/db/schema/inventory";
import {
  deliveryZones,
  bikes,
  riders,
  partnerCouriers,
} from "../src/db/schema/delivery";
import { createTraccarToken } from "../src/lib/tokens";
import { settings } from "../src/db/schema/misc";
import { staffEmailFromUsername } from "../src/lib/auth/staff-email";
import type { StaffRole } from "../src/lib/auth/permissions";
import { seedFullCatalog } from "./seed-menu";
import { ensureAuthTables } from "./ensure-auth-tables";
import { syncBetterAuthStaff } from "./lib/sync-better-auth";

const STAFF: { username: string; name: string; role: StaffRole }[] = [
  { username: "owner", name: "Owner", role: "owner" },
  { username: "cashier1", name: "Example Cashier", role: "cashier" },
  { username: "kitchen1", name: "Example Kitchen", role: "kitchen" },
  { username: "rider1", name: "Example Rider 1", role: "rider" },
  { username: "rider2", name: "Example Rider 2", role: "rider" },
];

async function main() {
  const minimal = process.argv.includes("--minimal");
  await ensureAuthTables();
  const { db, sql: pg } = scriptDb();

  console.warn(
    "\n*** EXAMPLE DATA: replace menu, prices, zones, fees, and credentials before go-live. ***\n",
  );

  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--allow-production")
  ) {
    throw new Error("Refusing to seed in production without --allow-production");
  }

  const password = process.env.SEED_OWNER_PASSWORD ?? `Seed-${nanoid(10)}!`;
  const pin = process.env.SEED_STAFF_PIN ?? nanoid(4).slice(0, 4);

  if (!process.env.SEED_OWNER_PASSWORD) {
    console.log(`Generated staff password (print once): ${password}`);
    console.log(`Generated staff PIN: ${pin}`);
  }

  const defaultSettings: Record<string, unknown> = {
    cafe_name: "Barachiel Cafe",
    cafe_lat: 8.9859568,
    cafe_lng: 38.8564346,
    cafe_landmark: "Barachiel Cafe",
    opening_hours: { mon: ["07:00", "22:00"], default: ["07:00", "22:00"] },
    partner_couriers_enabled: false,
    sms_enabled: false,
    offer_timeout_seconds: 90,
    road_factor: 1.3,
    avg_bike_speed_kmh: 15,
    max_delivery_km: 9,
    rider_stale_minutes: 5,
    staff_stale_minutes: 3,
    cafe_rider_commission_percent: 70,
    late_grace_minutes: 10,
    location_retention_days: 3,
    allow_negative_stock: true,
    payment_methods_enabled: ["cash", "telebirr", "cbe"],
    telebirr_account_display: "EXAMPLE – set in Settings",
    cbe_account_display: "EXAMPLE – set in Settings",
    telegram_staff_chat_id:
      process.env.TELEGRAM_STAFF_CHAT_ID != null
        ? Number(process.env.TELEGRAM_STAFF_CHAT_ID)
        : -100_000_000_0999,
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() },
      });
  }

  for (const [i, name] of [
    "Ingredients",
    "Rent",
    "Salaries",
    "Utilities",
    "Packaging",
    "Transport",
    "Maintenance",
    "Marketing",
    "Other",
  ].entries()) {
    const exists = await db
      .select()
      .from(expenseCategories)
      .where(eq(expenseCategories.name, name))
      .limit(1);
    if (exists.length === 0) {
      await db.insert(expenseCategories).values({
        name,
        isCogsIngredient: name === "Ingredients",
        sortOrder: i,
      });
    }
  }

  if (!minimal) {
    const zones = [
      { name: "Summit core", minKm: "0", maxKm: "2.5", fee: 2500, earn: 1800 },
      { name: "Summit & CMC", minKm: "2.5", maxKm: "5", fee: 4000, earn: 2800 },
      { name: "Summit extended", minKm: "5", maxKm: "9", fee: 6500, earn: 4500 },
    ];
    for (const [i, z] of zones.entries()) {
      const exists = await db
        .select()
        .from(deliveryZones)
        .where(eq(deliveryZones.name, z.name))
        .limit(1);
      if (exists.length === 0) {
        await db.insert(deliveryZones).values({
          name: z.name,
          minKm: z.minKm,
          maxKm: z.maxKm,
          feeSantim: z.fee,
          riderEarningSantim: z.earn,
          sortOrder: i,
          isExample: true,
        });
      }
    }
  }

  const telegramByUsername: Record<string, number | undefined> = {
    owner: Number(process.env.SEED_OWNER_TELEGRAM_USER_ID ?? "900000001"),
    cashier1: Number(process.env.SEED_CASHIER_TELEGRAM_USER_ID ?? "900000002"),
  };

  for (const s of STAFF) {
    const email = staffEmailFromUsername(s.username);
    const passwordHash = await bcrypt.hash(password, 10);
    const pinHash = await bcrypt.hash(pin, 10);
    const telegramUserId = telegramByUsername[s.username];
    await db
      .insert(users)
      .values({
        username: s.username,
        email,
        name: s.name,
        role: s.role,
        passwordHash,
        pinHash,
        mustChangePassword: true,
        telegramUserId:
          telegramUserId && Number.isFinite(telegramUserId)
            ? telegramUserId
            : null,
      })
      .onConflictDoUpdate({
        target: users.username,
        set: {
          email,
          name: s.name,
          role: s.role,
          passwordHash,
          pinHash,
          mustChangePassword: true,
          telegramUserId:
            telegramUserId && Number.isFinite(telegramUserId)
              ? telegramUserId
              : null,
          updatedAt: new Date(),
        },
      });
    await syncBetterAuthStaff(db, email, password, s.name);
  }

  if (!minimal) {
    await seedFullCatalog(db);

    for (const label of ["Cafe Bike 1", "Cafe Bike 2"]) {
      const exists = await db
        .select()
        .from(bikes)
        .where(eq(bikes.label, label))
        .limit(1);
      if (exists.length === 0) {
        await db.insert(bikes).values({ label });
      }
    }

    const riderLinks: { username: string; bikeLabel: string }[] = [
      { username: "rider1", bikeLabel: "Cafe Bike 1" },
      { username: "rider2", bikeLabel: "Cafe Bike 2" },
    ];
    const partnerName = "EXAMPLE Partner Couriers";
    const [existingPartner] = await db
      .select()
      .from(partnerCouriers)
      .where(eq(partnerCouriers.name, partnerName))
      .limit(1);
    let partnerId = existingPartner?.id;
    if (!partnerId) {
      const [ins] = await db
        .insert(partnerCouriers)
        .values({
          name: partnerName,
          isActive: false,
          commissionPercent: "10",
          notes: "Example — enable in Phase 3 settings",
        })
        .returning({ id: partnerCouriers.id });
      partnerId = ins?.id;
    }
    if (partnerId) {
      const [pr] = await db
        .select()
        .from(riders)
        .where(eq(riders.name, "EXAMPLE Partner Rider"))
        .limit(1);
      if (!pr) {
        await db.insert(riders).values({
          type: "partner",
          partnerCourierId: partnerId,
          name: "EXAMPLE Partner Rider",
          traccarToken: createTraccarToken(),
          isActive: false,
          presence: "offline",
        });
      }
    }

    for (const link of riderLinks) {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, link.username))
        .limit(1);
      const [bike] = await db
        .select()
        .from(bikes)
        .where(eq(bikes.label, link.bikeLabel))
        .limit(1);
      if (!user) continue;
      await db
        .insert(riders)
        .values({
          userId: user.id,
          type: "cafe_bike",
          name: user.name,
          bikeId: bike?.id ?? null,
          traccarToken: createTraccarToken(),
          presence: "offline",
        })
        .onConflictDoUpdate({
          target: riders.userId,
          set: { name: user.name, bikeId: bike?.id ?? null, updatedAt: new Date() },
        });
    }
  }

  await pg.end();
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});