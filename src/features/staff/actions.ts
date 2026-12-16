"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import { deliveries, riders } from "@/db/schema/delivery";
import { orders } from "@/db/schema/orders";
import { requireRole } from "@/lib/auth/session";
import type { StaffRole } from "@/lib/auth/permissions";
import { staffEmailFromUsername } from "@/lib/auth/staff-email";
import { createTraccarToken } from "@/lib/tokens";
import {
  avatarFromForm,
  persistAvatarImage,
} from "@/server/services/avatar-images";
import { syncBetterAuthStaff } from "@/server/services/staff-better-auth-sync";
import {
  generateStaffInvitePassword,
  normalizeStaffPhone,
} from "@/lib/staff/invite-credentials";

export type StaffInviteResult = {
  username: string;
  email: string;
  password: string;
  phone: string;
  role: StaffRole;
};

const STAFF_ROLES: StaffRole[] = ["owner", "cashier", "kitchen", "rider"];

function parseStaffRole(raw: string): StaffRole | null {
  return STAFF_ROLES.includes(raw as StaffRole) ? (raw as StaffRole) : null;
}

export async function createStaffMember(
  formData: FormData,
): Promise<StaffInviteResult> {
  await requireRole(["owner", "cashier"]);
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const role = parseStaffRole(String(formData.get("role") ?? ""));
  const autoPassword = formData.get("autoPassword") === "on";
  let password = String(formData.get("password") ?? "").trim();
  const pinRaw = String(formData.get("pin") ?? "").trim();
  const phone = normalizeStaffPhone(String(formData.get("phone") ?? ""));

  if (!username || !/^[a-z][a-z0-9_]{2,31}$/.test(username)) {
    throw new Error("INVALID_USERNAME");
  }
  if (!name) throw new Error("VALIDATION");
  if (!role || role === "owner") throw new Error("INVALID_ROLE");
  if (!phone) throw new Error("INVALID_PHONE");
  if (autoPassword || !password) {
    password = generateStaffInvitePassword();
  }
  if (password.length < 8) throw new Error("WEAK_PASSWORD");

  const db = getDb();
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (existing) throw new Error("USERNAME_TAKEN");

  const email = staffEmailFromUsername(username);
  const passwordHash = await bcrypt.hash(password, 10);
  const pinHash =
    pinRaw.length > 0 ? await bcrypt.hash(pinRaw, 10) : null;

  const rawTelegram = String(formData.get("telegramUserId") ?? "").trim();
  const telegramUserId =
    rawTelegram.length === 0
      ? null
      : Number.isFinite(Number(rawTelegram))
        ? Number(rawTelegram)
        : null;

  const [inserted] = await db
    .insert(users)
    .values({
      username,
      email,
      name,
      role,
      passwordHash,
      pinHash,
      telegramUserId,
      phone,
      mustChangePassword: true,
      isActive: true,
    })
    .returning({ id: users.id });

  if (!inserted) throw new Error("FAILED");

  await syncBetterAuthStaff(email, password, name);

  if (role === "rider") {
    await db.insert(riders).values({
      userId: inserted.id,
      type: "cafe_bike",
      name,
      phone,
      traccarToken: createTraccarToken(),
      presence: "offline",
      isActive: true,
    });
  }

  const file = avatarFromForm(formData, "avatar");
  if (file) {
    await persistAvatarImage("users", inserted.id, file);
  }

  revalidatePath("/admin/staff");
  revalidatePath("/admin/riders");

  return {
    username,
    email,
    password,
    phone,
    role,
  };
}

export async function saveStaffAdmin(formData: FormData) {
  await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  if (!userId) throw new Error("VALIDATION");

  const db = getDb();
  const [existing] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!existing) throw new Error("NOT_FOUND");

  const rawTelegram = String(formData.get("telegramUserId") ?? "").trim();
  const telegramUserId =
    rawTelegram.length === 0
      ? null
      : Number.isFinite(Number(rawTelegram))
        ? Number(rawTelegram)
        : null;

  const file = avatarFromForm(formData, "avatar");
  if (file) {
    try {
      await persistAvatarImage("users", userId, file);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
      if (msg === "INVALID_IMAGE_TYPE") throw new Error("INVALID_IMAGE_TYPE");
      if (msg === "IMAGE_TOO_LARGE") throw new Error("IMAGE_TOO_LARGE");
      throw e;
    }
  }

  if (existing.role !== "owner") {
    const role = parseStaffRole(String(formData.get("role") ?? ""));
    if (!role || role === "owner") throw new Error("INVALID_ROLE");
    await db
      .update(users)
      .set({ role, telegramUserId, updatedAt: new Date() })
      .where(eq(users.id, userId));

    if (role === "rider") {
      const [row] = await db
        .select({ name: users.name, phone: users.phone })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      const [linked] = await db
        .select({ id: riders.id })
        .from(riders)
        .where(eq(riders.userId, userId))
        .limit(1);
      if (!linked && row) {
        await db.insert(riders).values({
          userId,
          type: "cafe_bike",
          name: row.name,
          phone: row.phone,
          traccarToken: createTraccarToken(),
          presence: "offline",
          isActive: true,
        });
      }
    }
  } else {
    await db
      .update(users)
      .set({ telegramUserId, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  revalidatePath("/admin/staff");
  revalidatePath("/admin/riders");
  revalidatePath("/admin/profile");
}

export async function updateStaffRole(formData: FormData) {
  await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  const role = parseStaffRole(String(formData.get("role") ?? ""));
  if (!userId || !role || role === "owner") throw new Error("INVALID_ROLE");

  const db = getDb();
  const [row] = await db
    .select({
      role: users.role,
      name: users.name,
      phone: users.phone,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  if (row.role === "owner") {
    throw new Error("The owner role cannot be changed here.");
  }
  if (row.role === role) return;

  await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, userId));

  if (role === "rider") {
    const [linked] = await db
      .select({ id: riders.id })
      .from(riders)
      .where(eq(riders.userId, userId))
      .limit(1);
    if (!linked) {
      await db.insert(riders).values({
        userId,
        type: "cafe_bike",
        name: row.name,
        phone: row.phone,
        traccarToken: createTraccarToken(),
        presence: "offline",
        isActive: true,
      });
    }
  }

  revalidatePath("/admin/staff");
  revalidatePath("/admin/riders");
}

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

export async function deleteStaffMember(formData: FormData) {
  const owner = await requireRole(["owner"], "/admin/staff");
  const userId = String(formData.get("userId") ?? "");
  if (!userId) throw new Error("VALIDATION");
  if (userId === owner.userId) {
    throw new Error("You cannot remove your own account.");
  }

  const db = getDb();
  const [row] = await db
    .select({ role: users.role, username: users.username })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  if (row.role === "owner") {
    throw new Error("The owner account cannot be removed.");
  }

  const [placedOrder] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.placedByUserId, userId))
    .limit(1);
  if (placedOrder) {
    throw new Error(
      "This staff member has order history. Use Edit → Deactivate instead of deleting.",
    );
  }

  const [linkedRider] = await db
    .select({ id: riders.id, presence: riders.presence })
    .from(riders)
    .where(eq(riders.userId, userId))
    .limit(1);

  if (linkedRider) {
    if (linkedRider.presence === "on_delivery") {
      throw new Error("Rider is on a delivery — finish it before removing this account.");
    }
    const [delivery] = await db
      .select({ id: deliveries.id })
      .from(deliveries)
      .where(eq(deliveries.riderId, linkedRider.id))
      .limit(1);
    if (delivery) {
      throw new Error(
        "Linked rider has delivery history. Deactivate the staff account instead.",
      );
    }
    await db.delete(riders).where(eq(riders.id, linkedRider.id));
  }

  await db.delete(users).where(eq(users.id, userId));
  revalidatePath("/admin/staff");
  revalidatePath("/admin/riders");
}

export async function setStaffActive(userId: string, isActive: boolean) {
  await requireRole(["owner"], "/admin/staff");
  await getDb()
    .update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId));
  revalidatePath("/admin/staff");
}