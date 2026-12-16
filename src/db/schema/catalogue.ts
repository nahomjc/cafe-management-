import {
  boolean,
  integer,
  numeric,
  pgTable,
  text,
  uuid,
  index,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./helpers";
import { optionSelectionEnum } from "./enums";

export const categories = pgTable("categories", {
  id: id(),
  nameEn: text("name_en").notNull(),
  nameAm: text("name_am"),
  slug: text("slug").notNull().unique(),
  icon: text("icon"),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  ...timestamps,
});

export const menuItems = pgTable(
  "menu_items",
  {
    id: id(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    nameEn: text("name_en").notNull(),
    nameAm: text("name_am"),
    descriptionEn: text("description_en"),
    descriptionAm: text("description_am"),
    priceSantim: integer("price_santim").notNull(),
    imageKey: text("image_key"),
    prepMinutes: integer("prep_minutes").default(5).notNull(),
    isAvailable: boolean("is_available").default(true).notNull(),
    isPopular: boolean("is_popular").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    isExample: boolean("is_example").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    ...timestamps,
  },
  (t) => [
    index("menu_items_category_sort_idx").on(t.categoryId, t.sortOrder),
    index("menu_items_active_avail_idx").on(t.isActive, t.isAvailable),
  ],
);

export const menuItemOptions = pgTable("menu_item_options", {
  id: id(),
  menuItemId: uuid("menu_item_id")
    .notNull()
    .references(() => menuItems.id, { onDelete: "cascade" }),
  groupNameEn: text("group_name_en").notNull(),
  groupNameAm: text("group_name_am"),
  nameEn: text("name_en").notNull(),
  nameAm: text("name_am"),
  selection: optionSelectionEnum("selection").notNull(),
  isRequired: boolean("is_required").default(false).notNull(),
  maxSelect: integer("max_select").default(1).notNull(),
  priceDeltaSantim: integer("price_delta_santim").default(0).notNull(),
  recipeMultiplier: numeric("recipe_multiplier", { precision: 4, scale: 2 })
    .default("1")
    .notNull(),
  stockIngredientId: uuid("stock_ingredient_id"),
  stockQuantity: numeric("stock_quantity", { precision: 12, scale: 3 }),
  isDefault: boolean("is_default").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  ...timestamps,
});