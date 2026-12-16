import {
  bigint,
  boolean,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  uniqueIndex,
  bigserial,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./helpers";
import {
  deliveryStatusEnum,
  dispatchPreferenceEnum,
  locationSourceEnum,
  offerStatusEnum,
  riderPresenceEnum,
  riderTypeEnum,
} from "./enums";
import { users } from "./identity";
import { orders } from "./orders";

export const deliveryZones = pgTable("delivery_zones", {
  id: id(),
  name: text("name").notNull(),
  minKm: numeric("min_km", { precision: 5, scale: 2 }).notNull(),
  maxKm: numeric("max_km", { precision: 5, scale: 2 }).notNull(),
  feeSantim: integer("fee_santim").notNull(),
  riderEarningSantim: integer("rider_earning_santim").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isExample: boolean("is_example").default(false).notNull(),
  ...timestamps,
});

export const partnerCouriers = pgTable("partner_couriers", {
  id: id(),
  name: text("name").notNull(),
  contactName: text("contact_name"),
  phone: text("phone"),
  telegramGroupChatId: bigint("telegram_group_chat_id", { mode: "number" }),
  commissionPercent: numeric("commission_percent", { precision: 5, scale: 2 })
    .default("0")
    .notNull(),
  isActive: boolean("is_active").default(false).notNull(),
  notes: text("notes"),
  ...timestamps,
});

export const bikes = pgTable("bikes", {
  id: id(),
  label: text("label").notNull(),
  identifier: text("identifier"),
  isActive: boolean("is_active").default(true).notNull(),
  notes: text("notes"),
  ...timestamps,
});

export const riders = pgTable(
  "riders",
  {
    id: id(),
    userId: uuid("user_id").references(() => users.id),
    type: riderTypeEnum("type").notNull(),
    partnerCourierId: uuid("partner_courier_id").references(
      () => partnerCouriers.id,
    ),
    bikeId: uuid("bike_id").references(() => bikes.id),
    name: text("name").notNull(),
    phone: text("phone"),
    telegramChatId: bigint("telegram_chat_id", { mode: "number" }),
    telegramUserId: bigint("telegram_user_id", { mode: "number" }),
    telegramLinkCode: text("telegram_link_code"),
    telegramLinkExpiresAt: timestamp("telegram_link_expires_at", {
      withTimezone: true,
    }),
    traccarToken: text("traccar_token").notNull(),
    /** Rider share of delivery fee (%); null = use cafe default setting. */
    commissionPercent: numeric("commission_percent", {
      precision: 5,
      scale: 2,
    }),
    avatarKey: text("avatar_key"),
    presence: riderPresenceEnum("presence").default("offline").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    lastLat: numeric("last_lat", { precision: 9, scale: 6 }),
    lastLng: numeric("last_lng", { precision: 9, scale: 6 }),
    lastHeading: numeric("last_heading", { precision: 5, scale: 1 }),
    lastLocationAt: timestamp("last_location_at", { withTimezone: true }),
    lastLocationSource: locationSourceEnum("last_location_source"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("riders_user_idx").on(t.userId),
    uniqueIndex("riders_telegram_chat_idx").on(t.telegramChatId),
    uniqueIndex("riders_traccar_token_idx").on(t.traccarToken),
    index("riders_presence_idx").on(t.presence),
    index("riders_type_idx").on(t.type),
  ],
);

export const riderShifts = pgTable(
  "rider_shifts",
  {
    id: id(),
    riderId: uuid("rider_id")
      .notNull()
      .references(() => riders.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    bikeId: uuid("bike_id").references(() => bikes.id),
    startCashFloatSantim: integer("start_cash_float_santim")
      .default(0)
      .notNull(),
    ...timestamps,
  },
  (t) => [index("rider_shifts_rider_started_idx").on(t.riderId, t.startedAt)],
);

export const deliveries = pgTable(
  "deliveries",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: deliveryStatusEnum("status").notNull(),
    dispatchPreference: dispatchPreferenceEnum("dispatch_preference").notNull(),
    riderId: uuid("rider_id").references(() => riders.id),
    destLat: numeric("dest_lat", { precision: 9, scale: 6 }).notNull(),
    destLng: numeric("dest_lng", { precision: 9, scale: 6 }).notNull(),
    landmarkNote: text("landmark_note").notNull(),
    addressLabel: text("address_label"),
    distanceKm: numeric("distance_km", { precision: 6, scale: 2 }),
    zoneId: uuid("zone_id").references(() => deliveryZones.id),
    deliveryFeeSantim: integer("delivery_fee_santim").notNull(),
    riderEarningSantim: integer("rider_earning_santim").notNull(),
    offeredAt: timestamp("offered_at", { withTimezone: true }),
    assignedAt: timestamp("assigned_at", { withTimezone: true }),
    pickedUpAt: timestamp("picked_up_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    failedReason: text("failed_reason"),
    escalatedAt: timestamp("escalated_at", { withTimezone: true }),
    lateFlaggedAt: timestamp("late_flagged_at", { withTimezone: true }),
    signalLostAlertedAt: timestamp("signal_lost_alerted_at", {
      withTimezone: true,
    }),
    payoutId: uuid("payout_id"),
    /** Photo of order handed to customer (required from rider app). */
    handoffProofPhotoKey: text("handoff_proof_photo_key"),
    /** Commission % applied at delivery (snapshot for owner wallet review). */
    riderCommissionPercentApplied: numeric("rider_commission_percent_applied", {
      precision: 5,
      scale: 2,
    }),
    tier: integer("tier").default(1).notNull(),
    ...timestamps,
  },
  (t) => [
    index("deliveries_status_idx").on(t.status),
    index("deliveries_rider_status_idx").on(t.riderId, t.status),
    index("deliveries_delivered_at_idx").on(t.deliveredAt),
  ],
);

export const deliveryOffers = pgTable(
  "delivery_offers",
  {
    id: id(),
    deliveryId: uuid("delivery_id")
      .notNull()
      .references(() => deliveries.id, { onDelete: "cascade" }),
    riderId: uuid("rider_id")
      .notNull()
      .references(() => riders.id, { onDelete: "cascade" }),
    tier: integer("tier").notNull(),
    status: offerStatusEnum("status").default("pending").notNull(),
    offeredAt: timestamp("offered_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    telegramMessageId: bigint("telegram_message_id", { mode: "number" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("delivery_offers_unique_idx").on(
      t.deliveryId,
      t.riderId,
      t.tier,
    ),
    index("delivery_offers_rider_status_idx").on(t.riderId, t.status),
    index("delivery_offers_status_expires_idx").on(t.status, t.expiresAt),
  ],
);

export const riderLocations = pgTable(
  "rider_locations",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    riderId: uuid("rider_id")
      .notNull()
      .references(() => riders.id, { onDelete: "cascade" }),
    deliveryId: uuid("delivery_id").references(() => deliveries.id),
    lat: numeric("lat", { precision: 9, scale: 6 }).notNull(),
    lng: numeric("lng", { precision: 9, scale: 6 }).notNull(),
    heading: numeric("heading", { precision: 5, scale: 1 }),
    accuracyM: numeric("accuracy_m", { precision: 7, scale: 1 }),
    speedMps: numeric("speed_mps", { precision: 6, scale: 2 }),
    source: locationSourceEnum("source").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("rider_locations_rider_recorded_idx").on(t.riderId, t.recordedAt),
    index("rider_locations_delivery_recorded_idx").on(
      t.deliveryId,
      t.recordedAt,
    ),
    index("rider_locations_recorded_idx").on(t.recordedAt),
  ],
);

export const riderPayouts = pgTable("rider_payouts", {
  id: id(),
  riderId: uuid("rider_id")
    .notNull()
    .references(() => riders.id),
  periodStart: timestamp("period_start", { mode: "date" }).notNull(),
  periodEnd: timestamp("period_end", { mode: "date" }).notNull(),
  deliveriesCount: integer("deliveries_count").notNull(),
  amountSantim: integer("amount_santim").notNull(),
  status: text("status").notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  paidBy: uuid("paid_by").references(() => users.id),
  method: text("method"),
  note: text("note"),
  ...timestamps,
});