"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import {
  archiveCategory,
  archiveMenuItem,
  createCategory,
  createMenuItem,
  updateCategory,
  updateMenuItem,
  upsertRecipeLine,
} from "@/server/services/menu-admin";
import {
  clearMenuItemImage,
  persistMenuItemImage,
} from "@/server/services/menu-images";

async function maybeUploadMenuImage(menuItemId: string, formData: FormData) {
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    await persistMenuItemImage(menuItemId, file);
  }
}

async function revalidateMenu() {
  const { revalidatePath, revalidateTag } = await import("next/cache");
  revalidatePath("/admin/menu");
  revalidateTag("menu", { expire: 0 });
}

export async function addMenuCategory(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const nameEn = String(formData.get("nameEn") ?? "");
  const slug = String(formData.get("slug") ?? nameEn);
  if (!nameEn) throw new Error("VALIDATION");
  await createCategory({ nameEn, slug });
  await revalidateMenu();
}

export async function saveMenuCategory(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const id = String(formData.get("id") ?? "");
  const nameEn = String(formData.get("nameEn") ?? "");
  const slug = String(formData.get("slug") ?? nameEn);
  if (!id || !nameEn) throw new Error("VALIDATION");
  await updateCategory(id, { nameEn, slug });
  await revalidateMenu();
}

export async function deleteMenuCategory(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("VALIDATION");
  await archiveCategory(id);
  await revalidateMenu();
}

export async function addMenuItem(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const categoryId = String(formData.get("categoryId") ?? "");
  const nameEn = String(formData.get("nameEn") ?? "");
  const priceEtb = Number(formData.get("priceEtb"));
  if (!categoryId || !nameEn || !Number.isFinite(priceEtb)) {
    throw new Error("VALIDATION");
  }
  const row = await createMenuItem({
    categoryId,
    nameEn,
    priceSantim: Math.round(priceEtb * 100),
  });
  try {
    await maybeUploadMenuImage(row.id, formData);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
    if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
    if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
    throw e;
  }
  await revalidateMenu();
}

export async function saveMenuItem(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const id = String(formData.get("id") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const nameEn = String(formData.get("nameEn") ?? "");
  const priceEtb = Number(formData.get("priceEtb"));
  const isAvailable = formData.get("isAvailable") === "true";
  if (!id || !categoryId || !nameEn || !Number.isFinite(priceEtb)) {
    throw new Error("VALIDATION");
  }
  await updateMenuItem(id, {
    categoryId,
    nameEn,
    priceSantim: Math.round(priceEtb * 100),
    isAvailable,
  });
  const file = formData.get("image");
  const hasNewImage = file instanceof File && file.size > 0;
  if (formData.get("removeImage") === "true" && !hasNewImage) {
    await clearMenuItemImage(id);
  }
  try {
    await maybeUploadMenuImage(id, formData);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
    if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
    if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
    throw e;
  }
  await revalidateMenu();
}

export async function deleteMenuItemAction(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("VALIDATION");
  await archiveMenuItem(id);
  await revalidateMenu();
}

export async function saveRecipeLine(formData: FormData) {
  await requireRole(["owner"], "/admin/menu");
  const menuItemId = String(formData.get("menuItemId") ?? "");
  const ingredientId = String(formData.get("ingredientId") ?? "");
  const quantity = String(formData.get("quantity") ?? "");
  if (!menuItemId || !ingredientId || !quantity) throw new Error("VALIDATION");
  await upsertRecipeLine({ menuItemId, ingredientId, quantity });
  revalidatePath("/admin/menu");
}