"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { deliveries, riders } from "@/db/schema/delivery";
import { requireRole } from "@/lib/auth/session";
import { setRiderPresence } from "@/server/services/dispatch";
import {
  avatarFromForm,
  persistAvatarImage,
} from "@/server/services/avatar-images";
import { createTraccarToken } from "@/lib/tokens";

async function maybeUploadRiderAvatar(riderId: string, formData: FormData) {
  const file = avatarFromForm(formData, "avatar");
  if (file) await persistAvatarImage("riders", riderId, file);
}

export async function updateRiderAdmin(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/riders");

  const riderId = String(formData.get("riderId") ?? "");
  const presence = String(formData.get("presence") ?? "");
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const phone = phoneRaw.length > 0 ? phoneRaw : null;
  const bikeIdRaw = String(formData.get("bikeId") ?? "").trim();
  const bikeId = bikeIdRaw.length > 0 ? bikeIdRaw : null;
  const isActive = formData.get("isActive") === "on";
  const commissionRaw = String(formData.get("commissionPercent") ?? "").trim();
  const commissionPercent =
    commissionRaw.length > 0 ? commissionRaw : null;

  if (!riderId) throw new Error("VALIDATION");
  if (presence !== "offline" && presence !== "available" && presence !== "on_delivery") {
    throw new Error("VALIDATION");
  }

  const db = getDb();
  const [row] = await db.select().from(riders).where(eq(riders.id, riderId)).limit(1);
  if (!row) throw new Error("NOT_FOUND");

  if (presence === "on_delivery" && row.presence !== "on_delivery") {
    throw new Error("VALIDATION");
  }

  const presenceChanged =
    (presence === "offline" || presence === "available") &&
    presence !== row.presence;

  if (presenceChanged) {
    if (row.presence === "on_delivery" && presence === "available") {
      throw new Error("Rider is on a delivery — complete or reassign before going online.");
    }
    await setRiderPresence(riderId, presence);
  }

  await db
    .update(riders)
    .set({
      phone,
      bikeId,
      isActive,
      commissionPercent,
      updatedAt: new Date(),
    })
    .where(eq(riders.id, riderId));

  try {
    await maybeUploadRiderAvatar(riderId, formData);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
    if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
    if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
  }

  revalidatePath("/admin/riders");
}

export async function createCafeRider(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/riders");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("VALIDATION");

  const [rider] = await getDb()
    .insert(riders)
    .values({
      type: "cafe_bike",
      name,
      traccarToken: createTraccarToken(),
      presence: "offline",
      isActive: true,
    })
    .returning();

  if (rider) {
    try {
      await maybeUploadRiderAvatar(rider.id, formData);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
      if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
      if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
    }
  }

  revalidatePath("/admin/riders");
}

/** One-click “Go online” from the fleet table. */
export async function setRiderAvailableAdmin(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/riders");
  const riderId = String(formData.get("riderId") ?? "");
  if (!riderId) throw new Error("VALIDATION");

  const [row] = await getDb()
    .select({ presence: riders.presence, isActive: riders.isActive })
    .from(riders)
    .where(eq(riders.id, riderId))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  if (!row.isActive) throw new Error("Activate the rider before going online.");
  if (row.presence === "on_delivery") {
    throw new Error("Cannot go online while on delivery.");
  }

  await setRiderPresence(riderId, "available");
  revalidatePath("/admin/riders");
}

export async function setRiderOfflineAdmin(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/riders");
  const riderId = String(formData.get("riderId") ?? "");
  if (!riderId) throw new Error("VALIDATION");
  await setRiderPresence(riderId, "offline");
  revalidatePath("/admin/riders");
}

export async function deleteRiderAdmin(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/riders");
  const riderId = String(formData.get("riderId") ?? "");
  if (!riderId) throw new Error("VALIDATION");

  const db = getDb();
  const [row] = await db
    .select({ presence: riders.presence })
    .from(riders)
    .where(eq(riders.id, riderId))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  if (row.presence === "on_delivery") {
    throw new Error("Finish or reassign the active delivery before deleting this rider.");
  }

  const [linkedDelivery] = await db
    .select({ id: deliveries.id })
    .from(deliveries)
    .where(eq(deliveries.riderId, riderId))
    .limit(1);
  if (linkedDelivery) {
    throw new Error(
      "This rider has delivery history. Turn off “Active rider” in Edit instead of deleting.",
    );
  }

  await db.delete(riders).where(eq(riders.id, riderId));
  revalidatePath("/admin/riders");
}