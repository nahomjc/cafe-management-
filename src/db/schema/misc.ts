import {
  bigint,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./helpers";
import { notificationChannelEnum, notificationStatusEnum } from "./enums";
import { orders } from "./orders";
import { riders } from "./delivery";
import { users } from "./identity";

export const ratings = pgTable("ratings", {
  id: id(),
  orderId: uuid("order_id")
    .notNull()
    .unique()
    .references(() => orders.id, { onDelete: "cascade" }),
  stars: integer("stars").notNull(),
  comment: text("comment"),
  deliveryStars: integer("delivery_stars"),
  riderId: uuid("rider_id").references(() => riders.id),
  ...timestamps,
});

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    channel: notificationChannelEnum("channel").notNull(),
    templateKey: text("template_key").notNull(),
    recipient: text("recipient").notNull(),
    orderId: uuid("order_id").references(() => orders.id),
    payload: jsonb("payload"),
    status: notificationStatusEnum("status").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    lastError: text("last_error"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    dedupeKey: text("dedupe_key").unique(),
    readAt: timestamp("read_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("notifications_dedupe_idx").on(t.dedupeKey)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const botSessions = pgTable("bot_sessions", {
  chatId: bigint("chat_id", { mode: "number" }).primaryKey(),
  state: text("state").notNull(),
  context: jsonb("context"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const telegramUpdates = pgTable("telegram_updates", {
  updateId: bigint("update_id", { mode: "number" }).primaryKey(),
  receivedAt: timestamp("received_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull(),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

export const auditLog = pgTable("audit_log", {
  id: id(),
  actorUserId: uuid("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  before: jsonb("before"),
  after: jsonb("after"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const authAuditLog = pgTable("auth_audit_log", {
  id: id(),
  userId: uuid("user_id").references(() => users.id),
  event: text("event").notNull(),
  ip: text("ip"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});