import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { id, timestamps } from "./helpers";
import {
  orderSourceEnum,
  orderStatusEnum,
  orderTypeEnum,
  paymentMethodEnum,
  paymentStatusEnum,
} from "./enums";
import { customers, users } from "./identity";
import { menuItems } from "./catalogue";

export const orders = pgTable(
  "orders",
  {
    id: id(),
    orderNumber: integer("order_number")
      .generatedAlwaysAsIdentity({ startWith: 1001 })
      .notNull(),
    publicToken: text("public_token").notNull().unique(),
    idempotencyKey: text("idempotency_key").unique(),
    source: orderSourceEnum("source").notNull(),
    type: orderTypeEnum("type").notNull(),
    status: orderStatusEnum("status").default("pending").notNull(),
    customerId: uuid("customer_id").references(() => customers.id),
    customerName: text("customer_name"),
    customerPhone: text("customer_phone"),
    tableNumber: text("table_number"),
    notes: text("notes"),
    subtotalSantim: integer("subtotal_santim").notNull(),
    deliveryFeeSantim: integer("delivery_fee_santim").default(0).notNull(),
    discountSantim: integer("discount_santim").default(0).notNull(),
    discountReason: text("discount_reason"),
    totalSantim: integer("total_santim").notNull(),
    placedByUserId: uuid("placed_by_user_id").references(() => users.id),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    readyAt: timestamp("ready_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelReason: text("cancel_reason"),
    promisedAt: timestamp("promised_at", { withTimezone: true }),
    ratingRequestedAt: timestamp("rating_requested_at", { withTimezone: true }),
    locale: text("locale"),
    stockDeductedAt: timestamp("stock_deducted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("orders_status_created_idx").on(t.status, t.createdAt),
    index("orders_created_idx").on(t.createdAt),
    index("orders_customer_phone_idx").on(t.customerPhone),
    index("orders_type_status_idx").on(t.type, t.status),
    check(
      "orders_total_check",
      sql`${t.totalSantim} = ${t.subtotalSantim} + ${t.deliveryFeeSantim} - ${t.discountSantim}`,
    ),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItems.id),
    nameSnapshot: text("name_snapshot").notNull(),
    unitPriceSantim: integer("unit_price_santim").notNull(),
    optionsSnapshot: jsonb("options_snapshot").$type<
      {
        optionId: string;
        group: string;
        name: string;
        priceDelta: number;
      }[]
    >(),
    quantity: integer("quantity").notNull(),
    lineTotalSantim: integer("line_total_santim").notNull(),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    index("order_items_menu_item_idx").on(t.menuItemId),
    check("order_items_qty_check", sql`${t.quantity} > 0`),
  ],
);

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    fromStatus: orderStatusEnum("from_status"),
    toStatus: orderStatusEnum("to_status").notNull(),
    actorType: text("actor_type").notNull(),
    actorId: uuid("actor_id"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("order_status_history_order_idx").on(t.orderId, t.createdAt)],
);

export const payments = pgTable(
  "payments",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    method: paymentMethodEnum("method").notNull(),
    intentMethod: paymentMethodEnum("intent_method").notNull(),
    status: paymentStatusEnum("status").default("unpaid").notNull(),
    amountDueSantim: integer("amount_due_santim").notNull(),
    collectedAmountSantim: integer("collected_amount_santim"),
    collectedByRiderId: uuid("collected_by_rider_id"),
    collectedByUserId: uuid("collected_by_user_id").references(() => users.id),
    collectedAt: timestamp("collected_at", { withTimezone: true }),
    proofPhotoKey: text("proof_photo_key"),
    proofUploadedAt: timestamp("proof_uploaded_at", { withTimezone: true }),
    proofUploadedByRiderId: uuid("proof_uploaded_by_rider_id"),
    transferReference: text("transfer_reference"),
    verifiedBy: uuid("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    provider: text("provider").default("manual").notNull(),
    providerReference: text("provider_reference"),
    metadata: jsonb("metadata"),
    ...timestamps,
  },
  (t) => [
    index("payments_status_idx").on(t.status),
    index("payments_method_status_idx").on(t.method, t.status),
    check(
      "payments_proof_check",
      sql`${t.method} = 'cash' OR ${t.status} IN ('unpaid', 'rejected', 'refunded') OR ${t.proofPhotoKey} IS NOT NULL OR ${t.transferReference} IS NOT NULL`,
    ),
  ],
);

export const cashHandovers = pgTable("cash_handovers", {
  id: id(),
  riderId: uuid("rider_id").notNull(),
  amountSantim: integer("amount_santim").notNull(),
  receivedBy: uuid("received_by")
    .notNull()
    .references(() => users.id),
  closingId: uuid("closing_id"),
  note: text("note"),
  handedOverAt: timestamp("handed_over_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  ...timestamps,
});