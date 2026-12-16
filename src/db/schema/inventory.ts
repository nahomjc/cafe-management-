import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./helpers";
import {
  closingStatusEnum,
  expensePaidFromEnum,
  ingredientUnitEnum,
  stockMovementTypeEnum,
} from "./enums";
import { users } from "./identity";
import { menuItems } from "./catalogue";
import { orderItems } from "./orders";

export const ingredients = pgTable("ingredients", {
  id: id(),
  name: text("name").notNull(),
  unit: ingredientUnitEnum("unit").notNull(),
  currentStock: numeric("current_stock", { precision: 14, scale: 3 })
    .default("0")
    .notNull(),
  lowStockThreshold: numeric("low_stock_threshold", {
    precision: 14,
    scale: 3,
  }).notNull(),
  unitCostSantim: integer("unit_cost_santim").default(0).notNull(),
  lowStockAlertedAt: timestamp("low_stock_alerted_at", { withTimezone: true }),
  supplier: text("supplier"),
  imageKey: text("image_key"),
  isActive: boolean("is_active").default(true).notNull(),
  isExample: boolean("is_example").default(false).notNull(),
  ...timestamps,
});

export const recipes = pgTable(
  "recipes",
  {
    id: id(),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItems.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id),
    quantity: numeric("quantity", { precision: 14, scale: 3 }).notNull(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("recipes_menu_ingredient_idx").on(t.menuItemId, t.ingredientId),
  ],
);

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: id(),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id),
    type: stockMovementTypeEnum("type").notNull(),
    quantityDelta: numeric("quantity_delta", { precision: 14, scale: 3 }).notNull(),
    unitCostSantim: integer("unit_cost_santim"),
    orderItemId: uuid("order_item_id").references(() => orderItems.id),
    expenseId: uuid("expense_id"),
    userId: uuid("user_id").references(() => users.id),
    reason: text("reason"),
    balanceAfter: numeric("balance_after", { precision: 14, scale: 3 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("stock_movements_ingredient_created_idx").on(
      t.ingredientId,
      t.createdAt,
    ),
  ],
);

export const expenseCategories = pgTable("expense_categories", {
  id: id(),
  name: text("name").notNull(),
  isCogsIngredient: boolean("is_cogs_ingredient").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  ...timestamps,
});

export const expenses = pgTable(
  "expenses",
  {
    id: id(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => expenseCategories.id),
    amountSantim: integer("amount_santim").notNull(),
    expenseDate: date("expense_date").notNull(),
    paidFrom: expensePaidFromEnum("paid_from").default("drawer_cash").notNull(),
    vendor: text("vendor"),
    note: text("note"),
    receiptKey: text("receipt_key"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id),
    isRecurringHint: boolean("is_recurring_hint").default(false).notNull(),
    ...timestamps,
  },
  (t) => [
    index("expenses_date_idx").on(t.expenseDate),
    index("expenses_category_idx").on(t.categoryId),
  ],
);

export const dailyClosings = pgTable("daily_closings", {
  id: id(),
  businessDate: date("business_date").notNull().unique(),
  status: closingStatusEnum("status").notNull(),
  openingFloatSantim: integer("opening_float_santim").notNull(),
  countedCashSantim: integer("counted_cash_santim"),
  totals: jsonb("totals").notNull(),
  notes: text("notes"),
  closedBy: uuid("closed_by").references(() => users.id),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  reopenedBy: uuid("reopened_by").references(() => users.id),
  reopenedReason: text("reopened_reason"),
  ...timestamps,
});