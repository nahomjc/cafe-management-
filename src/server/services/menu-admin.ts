import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  categories,
  menuItems,
  menuItemOptions,
} from "@/db/schema/catalogue";
import { recipes, ingredients } from "@/db/schema/inventory";

export async function createCategory(input: {
  nameEn: string;
  slug: string;
  icon?: string;
}) {
  const [row] = await getDb()
    .insert(categories)
    .values({
      nameEn: input.nameEn,
      slug: input.slug.toLowerCase().replace(/\s+/g, "-"),
      icon: input.icon ?? null,
    })
    .returning();
  return row!;
}

export async function updateMenuItem(
  id: string,
  input: {
    categoryId: string;
    nameEn: string;
    priceSantim: number;
    prepMinutes?: number;
    isAvailable?: boolean;
  },
) {
  await getDb()
    .update(menuItems)
    .set({
      categoryId: input.categoryId,
      nameEn: input.nameEn,
      priceSantim: input.priceSantim,
      prepMinutes: input.prepMinutes ?? 5,
      isAvailable: input.isAvailable ?? true,
      updatedAt: new Date(),
    })
    .where(eq(menuItems.id, id));
}

export async function archiveMenuItem(id: string) {
  await getDb()
    .update(menuItems)
    .set({ isActive: false, isAvailable: false, updatedAt: new Date() })
    .where(eq(menuItems.id, id));
}

export async function updateCategory(
  id: string,
  input: { nameEn: string; slug: string },
) {
  await getDb()
    .update(categories)
    .set({
      nameEn: input.nameEn,
      slug: input.slug.toLowerCase().replace(/\s+/g, "-"),
      updatedAt: new Date(),
    })
    .where(eq(categories.id, id));
}

export async function archiveCategory(id: string) {
  await getDb()
    .update(categories)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(categories.id, id));
}

export async function createMenuItem(input: {
  categoryId: string;
  nameEn: string;
  priceSantim: number;
  prepMinutes?: number;
}) {
  const [row] = await getDb()
    .insert(menuItems)
    .values({
      categoryId: input.categoryId,
      nameEn: input.nameEn,
      priceSantim: input.priceSantim,
      prepMinutes: input.prepMinutes ?? 5,
    })
    .returning();
  return row!;
}

export async function upsertRecipeLine(input: {
  menuItemId: string;
  ingredientId: string;
  quantity: string;
}) {
  await getDb()
    .insert(recipes)
    .values({
      menuItemId: input.menuItemId,
      ingredientId: input.ingredientId,
      quantity: input.quantity,
    })
    .onConflictDoUpdate({
      target: [recipes.menuItemId, recipes.ingredientId],
      set: { quantity: input.quantity, updatedAt: new Date() },
    });
}

export async function getMenuItemEditor(menuItemId: string) {
  const db = getDb();
  const [item] = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.id, menuItemId))
    .limit(1);
  if (!item) return null;
  const recipeRows = await db
    .select({
      recipe: recipes,
      ingredientName: ingredients.name,
      ingredientUnit: ingredients.unit,
    })
    .from(recipes)
    .innerJoin(ingredients, eq(ingredients.id, recipes.ingredientId))
    .where(eq(recipes.menuItemId, menuItemId));
  const options = await db
    .select()
    .from(menuItemOptions)
    .where(eq(menuItemOptions.menuItemId, menuItemId));
  return { item, recipeRows, options };
}

export async function updateIngredient(
  id: string,
  input: {
    name: string;
    unit: "g" | "ml" | "pcs" | "kg" | "l";
    currentStock: string;
    lowStockThreshold: string;
  },
) {
  await getDb()
    .update(ingredients)
    .set({
      name: input.name,
      unit: input.unit,
      currentStock: input.currentStock,
      lowStockThreshold: input.lowStockThreshold,
      updatedAt: new Date(),
    })
    .where(eq(ingredients.id, id));
}

export async function archiveIngredient(id: string) {
  await getDb()
    .update(ingredients)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(ingredients.id, id));
}

export async function createIngredient(input: {
  name: string;
  unit: "g" | "ml" | "pcs" | "kg" | "l";
  currentStock: string;
  lowStockThreshold: string;
  unitCostSantim?: number;
}) {
  const [row] = await getDb()
    .insert(ingredients)
    .values({
      name: input.name,
      unit: input.unit,
      currentStock: input.currentStock,
      lowStockThreshold: input.lowStockThreshold,
      unitCostSantim: input.unitCostSantim ?? 0,
    })
    .returning();
  return row!;
}