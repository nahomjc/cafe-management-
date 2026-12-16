"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import {
  recordStockMovement,
  type StockAdjustmentType,
} from "@/server/services/stock-admin";
import {
  archiveIngredient,
  createIngredient,
  updateIngredient,
} from "@/server/services/menu-admin";

export async function adjustStock(formData: FormData) {
  const staff = await requireRole(["owner"], "/admin/inventory");
  const ingredientId = String(formData.get("ingredientId") ?? "");
  const type = String(formData.get("type") ?? "adjustment") as StockAdjustmentType;
  const qty = Number(formData.get("quantity"));
  const reason = String(formData.get("reason") ?? "");
  if (!ingredientId || !Number.isFinite(qty) || qty === 0) {
    throw new Error("VALIDATION");
  }
  let delta = qty;
  if (type === "waste" && qty > 0) delta = -qty;
  await recordStockMovement({
    ingredientId,
    type,
    quantityDelta: delta,
    reason: reason || undefined,
    userId: staff.userId,
  });
  revalidatePath("/admin/inventory");
}

export async function addIngredient(formData: FormData) {
  await requireRole(["owner"], "/admin/inventory");
  const name = String(formData.get("name") ?? "");
  const unit = String(formData.get("unit") ?? "g") as "g" | "ml" | "pcs";
  const stock = String(formData.get("currentStock") ?? "0");
  const threshold = String(formData.get("lowStockThreshold") ?? "0");
  if (!name) throw new Error("VALIDATION");
  await createIngredient({
    name,
    unit,
    currentStock: stock,
    lowStockThreshold: threshold,
  });
  revalidatePath("/admin/inventory");
}

export async function saveIngredient(formData: FormData) {
  await requireRole(["owner"], "/admin/inventory");
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "");
  const unit = String(formData.get("unit") ?? "g") as "g" | "ml" | "pcs";
  const stock = String(formData.get("currentStock") ?? "0");
  const threshold = String(formData.get("lowStockThreshold") ?? "0");
  if (!id || !name) throw new Error("VALIDATION");
  await updateIngredient(id, {
    name,
    unit,
    currentStock: stock,
    lowStockThreshold: threshold,
  });
  revalidatePath("/admin/inventory");
}

export async function deleteIngredient(formData: FormData) {
  await requireRole(["owner"], "/admin/inventory");
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("VALIDATION");
  await archiveIngredient(id);
  revalidatePath("/admin/inventory");
}