import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "owner",
  "cashier",
  "kitchen",
  "rider",
]);

export const orderSourceEnum = pgEnum("order_source", ["web", "pos"]);
export const orderTypeEnum = pgEnum("order_type", [
  "dine_in",
  "takeaway",
  "delivery",
]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
  "rejected",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "cash",
  "telebirr",
  "cbe",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "unpaid",
  "collected",
  "settled",
  "pending_verification",
  "verified",
  "rejected",
  "refunded",
]);

export const deliveryStatusEnum = pgEnum("delivery_status", [
  "awaiting_dispatch",
  "offered",
  "assigned",
  "picked_up",
  "delivered",
  "failed",
  "cancelled",
]);

export const offerStatusEnum = pgEnum("offer_status", [
  "pending",
  "accepted",
  "declined",
  "expired",
  "withdrawn",
]);

export const riderTypeEnum = pgEnum("rider_type", ["cafe_bike", "partner"]);
export const riderPresenceEnum = pgEnum("rider_presence", [
  "offline",
  "available",
  "on_delivery",
]);

export const stockMovementTypeEnum = pgEnum("stock_movement_type", [
  "opening",
  "purchase",
  "sale",
  "sale_reversal",
  "waste",
  "adjustment",
]);

export const ingredientUnitEnum = pgEnum("ingredient_unit", [
  "g",
  "kg",
  "ml",
  "l",
  "pcs",
]);

export const expensePaidFromEnum = pgEnum("expense_paid_from", [
  "drawer_cash",
  "bank",
  "mobile_money",
  "other",
]);

export const notificationChannelEnum = pgEnum("notification_channel", [
  "telegram_staff",
  "telegram_rider",
  "sms",
  "in_app",
]);

export const notificationStatusEnum = pgEnum("notification_status", [
  "queued",
  "sent",
  "failed",
  "skipped",
]);

export const dispatchPreferenceEnum = pgEnum("dispatch_preference", [
  "cafe_first",
  "partner_only",
]);

export const locationSourceEnum = pgEnum("location_source", [
  "telegram",
  "traccar",
]);

export const closingStatusEnum = pgEnum("closing_status", ["open", "closed"]);

export const optionSelectionEnum = pgEnum("option_selection", [
  "single",
  "multiple",
]);