"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { partnerCouriers, riders } from "@/db/schema/delivery";
import { requireRole } from "@/lib/auth/session";
import { createTraccarToken } from "@/lib/tokens";
import {
  avatarFromForm,
  persistAvatarImage,
} from "@/server/services/avatar-images";
import {
  createRiderPayout,
  markPayoutPaid,
} from "@/server/services/payouts";

export async function createPartnerCourier(formData: FormData) {
  await requireRole(["owner"], "/admin/riders");
  const name = String(formData.get("name") ?? "");
  const commission = String(formData.get("commissionPercent") ?? "10");
  if (!name) throw new Error("VALIDATION");
  await getDb().insert(partnerCouriers).values({
    name,
    commissionPercent: commission,
    isActive: false,
  });
  revalidatePath("/admin/riders");
}

export async function togglePartnerActive(partnerId: string, isActive: boolean) {
  await requireRole(["owner"], "/admin/riders");
  await getDb()
    .update(partnerCouriers)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(partnerCouriers.id, partnerId));
  revalidatePath("/admin/riders");
  revalidatePath("/checkout");
}

export async function togglePartnerActiveForm(formData: FormData) {
  await requireRole(["owner"], "/admin/riders");
  const partnerId = String(formData.get("partnerId") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!partnerId) throw new Error("VALIDATION");
  await togglePartnerActive(partnerId, isActive);
}

export async function markPayoutPaidForm(formData: FormData) {
  const payoutId = String(formData.get("payoutId") ?? "");
  if (!payoutId) throw new Error("VALIDATION");
  await runMarkPayoutPaid(payoutId);
}

export async function createPartnerRider(formData: FormData) {
  await requireRole(["owner"], "/admin/riders");
  const partnerId = String(formData.get("partnerCourierId") ?? "");
  const name = String(formData.get("name") ?? "");
  if (!partnerId || !name) throw new Error("VALIDATION");
  const [rider] = await getDb()
    .insert(riders)
    .values({
      type: "partner",
      partnerCourierId: partnerId,
      name,
      traccarToken: createTraccarToken(),
      presence: "offline",
      isActive: true,
    })
    .returning();

  const file = avatarFromForm(formData, "avatar");
  if (rider && file) {
    await persistAvatarImage("riders", rider.id, file);
  }
  revalidatePath("/admin/riders");
}

export async function runCreatePayout(formData: FormData) {
  const staff = await requireRole(["owner"], "/admin/riders");
  const riderId = String(formData.get("riderId") ?? "");
  const start = String(formData.get("periodStart") ?? "");
  const end = String(formData.get("periodEnd") ?? "");
  if (!riderId || !start || !end) throw new Error("VALIDATION");
  await createRiderPayout(riderId, start, end, staff.userId);
  revalidatePath("/admin/riders");
}

export async function runMarkPayoutPaid(payoutId: string) {
  const staff = await requireRole(["owner"], "/admin/riders");
  await markPayoutPaid(payoutId, staff.userId);
  revalidatePath("/admin/riders");
}