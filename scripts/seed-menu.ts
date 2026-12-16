import { eq } from "drizzle-orm";
import type { scriptDb } from "./lib/db";
import { categories, menuItems, menuItemOptions } from "../src/db/schema/catalogue";
import { ingredients, recipes } from "../src/db/schema/inventory";

type Db = ReturnType<typeof scriptDb>["db"];

const INGREDIENT_DEFS: {
  name: string;
  unit: "g" | "ml" | "pcs";
  stock: string;
  threshold: string;
  cost: number;
}[] = [
  { name: "EXAMPLE Coffee beans", unit: "g", stock: "5000", threshold: "500", cost: 1 },
  { name: "EXAMPLE Milk", unit: "ml", stock: "2500", threshold: "2000", cost: 2 },
  { name: "EXAMPLE Sugar", unit: "g", stock: "1200", threshold: "1000", cost: 1 },
  { name: "EXAMPLE Tea leaves", unit: "g", stock: "800", threshold: "200", cost: 2 },
  { name: "EXAMPLE Bread", unit: "pcs", stock: "40", threshold: "10", cost: 1500 },
  { name: "EXAMPLE Eggs", unit: "pcs", stock: "60", threshold: "12", cost: 1200 },
  { name: "EXAMPLE Flour", unit: "g", stock: "3000", threshold: "500", cost: 1 },
  { name: "EXAMPLE Butter", unit: "g", stock: "800", threshold: "200", cost: 3 },
  { name: "EXAMPLE Cooking oil", unit: "ml", stock: "2000", threshold: "400", cost: 2 },
  { name: "EXAMPLE Berbere spice", unit: "g", stock: "400", threshold: "100", cost: 4 },
  { name: "EXAMPLE Tomatoes", unit: "g", stock: "2000", threshold: "500", cost: 2 },
  { name: "EXAMPLE Onions", unit: "g", stock: "1500", threshold: "400", cost: 1 },
  { name: "EXAMPLE Fava beans", unit: "g", stock: "1500", threshold: "400", cost: 2 },
  { name: "EXAMPLE Beef patty", unit: "pcs", stock: "25", threshold: "5", cost: 8000 },
  { name: "EXAMPLE Burger bun", unit: "pcs", stock: "30", threshold: "8", cost: 2000 },
  { name: "EXAMPLE Chicken breast", unit: "g", stock: "2000", threshold: "500", cost: 3 },
  { name: "EXAMPLE Pasta", unit: "g", stock: "2500", threshold: "500", cost: 2 },
  { name: "EXAMPLE Tomato sauce", unit: "g", stock: "1500", threshold: "400", cost: 2 },
  { name: "EXAMPLE Chickpea flour", unit: "g", stock: "1000", threshold: "300", cost: 2 },
  { name: "EXAMPLE Mango", unit: "pcs", stock: "20", threshold: "5", cost: 2500 },
  { name: "EXAMPLE Avocado", unit: "pcs", stock: "20", threshold: "5", cost: 3000 },
  { name: "EXAMPLE Chocolate cake slices", unit: "pcs", stock: "12", threshold: "3", cost: 4500 },
  { name: "EXAMPLE Cookies", unit: "pcs", stock: "40", threshold: "10", cost: 1200 },
  { name: "EXAMPLE Bottled water", unit: "pcs", stock: "48", threshold: "12", cost: 800 },
  { name: "EXAMPLE Soft drinks", unit: "pcs", stock: "36", threshold: "12", cost: 1500 },
];

type MenuRow = {
  category: string;
  nameEn: string;
  priceSantim: number;
  popular?: boolean;
  recipe: { ing: string; qty: string }[];
};

const MENU: MenuRow[] = [
  { category: "coffee", nameEn: "EXAMPLE Espresso", priceSantim: 3500, popular: true, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "18" }] },
  { category: "coffee", nameEn: "EXAMPLE Macchiato", priceSantim: 4000, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "18" }, { ing: "EXAMPLE Milk", qty: "30" }] },
  { category: "coffee", nameEn: "EXAMPLE Cappuccino", priceSantim: 4500, popular: true, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "18" }, { ing: "EXAMPLE Milk", qty: "120" }] },
  { category: "coffee", nameEn: "EXAMPLE Latte", priceSantim: 5000, popular: true, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "18" }, { ing: "EXAMPLE Milk", qty: "200" }] },
  { category: "coffee", nameEn: "EXAMPLE Americano", priceSantim: 3500, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "18" }] },
  { category: "coffee", nameEn: "EXAMPLE Jebena Buna", priceSantim: 3000, recipe: [{ ing: "EXAMPLE Coffee beans", qty: "25" }] },
  { category: "breakfast", nameEn: "EXAMPLE Chechebsa", priceSantim: 8000, recipe: [{ ing: "EXAMPLE Flour", qty: "150" }, { ing: "EXAMPLE Butter", qty: "30" }] },
  { category: "breakfast", nameEn: "EXAMPLE Firfir", priceSantim: 9000, recipe: [{ ing: "EXAMPLE Bread", qty: "2" }, { ing: "EXAMPLE Berbere spice", qty: "15" }] },
  { category: "breakfast", nameEn: "EXAMPLE Ful", priceSantim: 7000, recipe: [{ ing: "EXAMPLE Fava beans", qty: "200" }, { ing: "EXAMPLE Onions", qty: "40" }] },
  { category: "breakfast", nameEn: "EXAMPLE Scrambled Eggs & Toast", priceSantim: 8500, recipe: [{ ing: "EXAMPLE Eggs", qty: "2" }, { ing: "EXAMPLE Bread", qty: "2" }] },
  { category: "breakfast", nameEn: "EXAMPLE Pancakes", priceSantim: 7500, recipe: [{ ing: "EXAMPLE Flour", qty: "120" }, { ing: "EXAMPLE Eggs", qty: "1" }, { ing: "EXAMPLE Milk", qty: "80" }] },
  { category: "lunch", nameEn: "EXAMPLE Beef Burger", priceSantim: 18000, popular: true, recipe: [{ ing: "EXAMPLE Beef patty", qty: "1" }, { ing: "EXAMPLE Burger bun", qty: "1" }] },
  { category: "lunch", nameEn: "EXAMPLE Club Sandwich", priceSantim: 16000, recipe: [{ ing: "EXAMPLE Bread", qty: "3" }, { ing: "EXAMPLE Chicken breast", qty: "80" }] },
  { category: "lunch", nameEn: "EXAMPLE Chicken Sandwich", priceSantim: 17000, recipe: [{ ing: "EXAMPLE Bread", qty: "2" }, { ing: "EXAMPLE Chicken breast", qty: "100" }] },
  { category: "lunch", nameEn: "EXAMPLE Pasta with Tomato Sauce", priceSantim: 15000, recipe: [{ ing: "EXAMPLE Pasta", qty: "180" }, { ing: "EXAMPLE Tomato sauce", qty: "120" }] },
  { category: "lunch", nameEn: "EXAMPLE Shiro", priceSantim: 12000, recipe: [{ ing: "EXAMPLE Chickpea flour", qty: "80" }, { ing: "EXAMPLE Onions", qty: "50" }] },
  { category: "drinks", nameEn: "EXAMPLE Fresh Mango Juice", priceSantim: 8000, recipe: [{ ing: "EXAMPLE Mango", qty: "2" }] },
  { category: "drinks", nameEn: "EXAMPLE Avocado Juice", priceSantim: 8000, recipe: [{ ing: "EXAMPLE Avocado", qty: "1" }, { ing: "EXAMPLE Milk", qty: "100" }] },
  { category: "drinks", nameEn: "EXAMPLE Spris", priceSantim: 9000, recipe: [{ ing: "EXAMPLE Mango", qty: "1" }, { ing: "EXAMPLE Avocado", qty: "1" }] },
  { category: "drinks", nameEn: "EXAMPLE Black Tea", priceSantim: 2500, recipe: [{ ing: "EXAMPLE Tea leaves", qty: "5" }] },
  { category: "drinks", nameEn: "EXAMPLE Spiced Tea", priceSantim: 3000, recipe: [{ ing: "EXAMPLE Tea leaves", qty: "5" }, { ing: "EXAMPLE Sugar", qty: "10" }] },
  { category: "drinks", nameEn: "EXAMPLE Bottled Water", priceSantim: 2000, recipe: [{ ing: "EXAMPLE Bottled water", qty: "1" }] },
  { category: "drinks", nameEn: "EXAMPLE Soft Drink", priceSantim: 3500, recipe: [{ ing: "EXAMPLE Soft drinks", qty: "1" }] },
  { category: "desserts", nameEn: "EXAMPLE Chocolate Cake Slice", priceSantim: 9000, popular: true, recipe: [{ ing: "EXAMPLE Chocolate cake slices", qty: "1" }] },
  { category: "desserts", nameEn: "EXAMPLE Cookies", priceSantim: 4000, recipe: [{ ing: "EXAMPLE Cookies", qty: "2" }] },
];

export async function seedFullCatalog(db: Db) {
  const ingByName = new Map<string, string>();

  for (const def of INGREDIENT_DEFS) {
    const [existing] = await db
      .select()
      .from(ingredients)
      .where(eq(ingredients.name, def.name))
      .limit(1);
    if (existing) {
      ingByName.set(def.name, existing.id);
      continue;
    }
    const [ins] = await db
      .insert(ingredients)
      .values({
        name: def.name,
        unit: def.unit,
        currentStock: def.stock,
        lowStockThreshold: def.threshold,
        unitCostSantim: def.cost,
        isExample: true,
      })
      .returning({ id: ingredients.id });
    ingByName.set(def.name, ins!.id);
  }

  const catDefs = [
    { slug: "coffee", nameEn: "Coffee", icon: "Coffee" },
    { slug: "breakfast", nameEn: "Breakfast", icon: "Croissant" },
    { slug: "lunch", nameEn: "Lunch", icon: "Sandwich" },
    { slug: "drinks", nameEn: "Drinks", icon: "GlassWater" },
    { slug: "desserts", nameEn: "Desserts", icon: "Cake" },
  ];
  const catBySlug = new Map<string, string>();
  for (const [i, c] of catDefs.entries()) {
    await db.insert(categories).values({ ...c, sortOrder: i }).onConflictDoNothing();
    const [row] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, c.slug))
      .limit(1);
    if (row) catBySlug.set(c.slug, row.id);
  }

  const beansId = ingByName.get("EXAMPLE Coffee beans");

  for (const [sort, row] of MENU.entries()) {
    const categoryId = catBySlug.get(row.category);
    if (!categoryId) continue;

    let menuItemId: string;
    const [existing] = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.nameEn, row.nameEn))
      .limit(1);
    if (existing) {
      menuItemId = existing.id;
      await db
        .update(menuItems)
        .set({
          priceSantim: row.priceSantim,
          isPopular: Boolean(row.popular),
          isExample: true,
          sortOrder: sort,
        })
        .where(eq(menuItems.id, menuItemId));
    } else {
      const [ins] = await db
        .insert(menuItems)
        .values({
          categoryId,
          nameEn: row.nameEn,
          priceSantim: row.priceSantim,
          isPopular: Boolean(row.popular),
          isExample: true,
          sortOrder: sort,
        })
        .returning({ id: menuItems.id });
      menuItemId = ins!.id;
    }

    for (const line of row.recipe) {
      const ingId = ingByName.get(line.ing);
      if (!ingId) continue;
      await db
        .insert(recipes)
        .values({
          menuItemId,
          ingredientId: ingId,
          quantity: line.qty,
        })
        .onConflictDoUpdate({
          target: [recipes.menuItemId, recipes.ingredientId],
          set: { quantity: line.qty, updatedAt: new Date() },
        });
    }

    if (row.category === "coffee") {
      const coffeeOpts = [
        { groupNameEn: "Size", nameEn: "Small", delta: -500, mult: "0.8", default: false },
        { groupNameEn: "Size", nameEn: "Regular", delta: 0, mult: "1", default: true },
        { groupNameEn: "Size", nameEn: "Large", delta: 1000, mult: "1.3", default: false },
        {
          groupNameEn: "Extras",
          nameEn: "Extra shot",
          delta: 2000,
          mult: "1",
          default: false,
          stockIng: beansId,
          stockQty: "18",
        },
        { groupNameEn: "Extras", nameEn: "Extra sugar", delta: 0, mult: "1", default: false },
      ];
      const existingOpts = await db
        .select()
        .from(menuItemOptions)
        .where(eq(menuItemOptions.menuItemId, menuItemId));
      for (const [oi, opt] of coffeeOpts.entries()) {
        if (
          existingOpts.some(
            (d) => d.nameEn === opt.nameEn && d.groupNameEn === opt.groupNameEn,
          )
        ) {
          continue;
        }
        await db.insert(menuItemOptions).values({
          menuItemId,
          groupNameEn: opt.groupNameEn,
          nameEn: opt.nameEn,
          selection: "single",
          isRequired: opt.groupNameEn === "Size",
          priceDeltaSantim: opt.delta,
          recipeMultiplier: opt.mult,
          stockIngredientId: opt.stockIng ?? null,
          stockQuantity: opt.stockQty ?? null,
          isDefault: opt.default,
          sortOrder: oi,
        });
      }
    }
  }
}