"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import { requireRole } from "@/lib/auth/session";
import {
  avatarFromForm,
  persistAvatarImage,
} from "@/server/services/avatar-images";

export async function updateStaffTelegram(formData: FormData) {
  await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  const raw = String(formData.get("telegramUserId") ?? "").trim();
  const telegramUserId =
    raw.length === 0 ? null : Number.isFinite(Number(raw)) ? Number(raw) : null;
  if (!userId) throw new Error("VALIDATION");
  await getDb()
    .update(users)
    .set({ telegramUserId, updatedAt: new Date() })
    .where(eq(users.id, userId));
  revalidatePath("/admin/staff");
}

export async function toggleStaffActive(formData: FormData) {
  await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!userId) throw new Error("VALIDATION");
  await getDb()
    .update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId));
  revalidatePath("/admin/staff");
}

export async function uploadStaffAvatar(formData: FormData) {
  await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  const file = avatarFromForm(formData, "avatar");
  if (!userId || !file) throw new Error("VALIDATION");
  try {
    await persistAvatarImage("users", userId, file);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
    if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
    if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
    throw e;
  }
  revalidatePath("/admin/staff");
  revalidatePath("/admin/profile");
}

export async function setStaffActive(userId: string, isActive: boolean) {
  await requireRole(["owner"], "/admin/staff");
  await getDb()
    .update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId));
  revalidatePath("/admin/staff");
}