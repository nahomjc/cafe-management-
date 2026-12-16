import {
  bigint,
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./helpers";
import { userRoleEnum } from "./enums";

export const users = pgTable(
  "users",
  {
    id: id(),
    username: text("username").notNull().unique(),
    email: text("email"),
    name: text("name").notNull(),
    phone: text("phone"),
    role: userRoleEnum("role").notNull(),
    passwordHash: text("password_hash").notNull(),
    pinHash: text("pin_hash"),
    pinFailedAttempts: integer("pin_failed_attempts").default(0).notNull(),
    pinLockedUntil: timestamp("pin_locked_until", { withTimezone: true }),
    telegramUserId: bigint("telegram_user_id", { mode: "number" }),
    locale: text("locale").default("en").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    mustChangePassword: boolean("must_change_password").default(false).notNull(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    /** Updated by admin/kitchen heartbeat — used for outage-aware team presence. */
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    avatarKey: text("avatar_key"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("users_username_idx").on(t.username),
    uniqueIndex("users_email_idx").on(t.email),
    uniqueIndex("users_telegram_user_id_idx").on(t.telegramUserId),
  ],
);

export const customers = pgTable(
  "customers",
  {
    id: id(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    passwordHash: text("password_hash"),
    telegramUserId: bigint("telegram_user_id", { mode: "number" }),
    notes: text("notes"),
    isBlocked: boolean("is_blocked").default(false).notNull(),
    ordersCount: integer("orders_count").default(0).notNull(),
    totalSpentSantim: integer("total_spent_santim").default(0).notNull(),
    lastOrderAt: timestamp("last_order_at", { withTimezone: true }),
    avatarKey: text("avatar_key"),
    ...timestamps,
  },
  (t) => [uniqueIndex("customers_phone_idx").on(t.phone)],
);

export const customerAddresses = pgTable(
  "customer_addresses",
  {
    id: id(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    label: text("label"),
    lat: text("lat"),
    lng: text("lng"),
    landmarkNote: text("landmark_note").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("customer_addresses_customer_idx").on(t.customerId)],
);