"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import { requireRole } from "@/lib/auth/session";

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

export async function setStaffActive(userId: string, isActive: boolean) {
  await requireRole(["owner"], "/admin/staff");
  await getDb()
    .update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId));
  revalidatePath("/admin/staff");
}