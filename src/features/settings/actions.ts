"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { setSetting } from "@/lib/settings/get-setting";
import type { SettingsKey } from "@/lib/settings/defaults";

const OWNER_KEYS: SettingsKey[] = [
  "cafe_name",
  "cafe_phone",
  "cafe_landmark",
  "cafe_lat",
  "cafe_lng",
  "max_delivery_km",
  "ordering_paused",
  "auto_accept_orders",
  "sms_enabled",
  "min_order_santim",
  "telebirr_account_display",
  "cbe_account_display",
  "opening_float_santim",
  "telegram_staff_chat_id",
  "partner_couriers_enabled",
];

export async function updateOwnerSettings(formData: FormData) {
  const staff = await requireRole(["owner"], "/admin/settings");
  const boolKeys = new Set<SettingsKey>([
    "ordering_paused",
    "auto_accept_orders",
    "sms_enabled",
    "partner_couriers_enabled",
  ]);

  for (const key of OWNER_KEYS) {
    let value: unknown;
    if (boolKeys.has(key)) {
      value = formData.get(key) === "on";
    } else {
      const raw = formData.get(key);
      if (raw == null || String(raw).length === 0) {
        if (key === "telegram_staff_chat_id") value = null;
        else continue;
      } else if (key === "opening_float_santim") {
        value = Math.round(Number(raw) * 100);
      } else if (key === "min_order_santim") {
        value = Math.round(Number(raw) * 100);
      } else if (
        key === "cafe_lat" ||
        key === "cafe_lng" ||
        key === "max_delivery_km"
      ) {
        value = Number(raw);
      } else if (key === "telegram_staff_chat_id") {
        const n = Number(raw);
        value = Number.isFinite(n) && n !== 0 ? n : null;
      } else {
        value = String(raw);
      }
    }
    await setSetting(key, value, staff.userId);
  }
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/checkout");
}
