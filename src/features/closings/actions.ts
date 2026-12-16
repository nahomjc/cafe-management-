"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { closeDay } from "@/server/services/closings";

export async function runCloseDay(formData: FormData) {
  const staff = await requireRole(["owner", "cashier"], "/admin/closings");
  const date = String(formData.get("businessDate") ?? "");
  const counted = Number(formData.get("countedCashSantim"));
  const notes = String(formData.get("notes") ?? "");
  if (!date || !Number.isFinite(counted)) throw new Error("VALIDATION");
  await closeDay(date, Math.round(counted * 100), staff.userId, notes || undefined);
  revalidatePath("/admin/closings");
}