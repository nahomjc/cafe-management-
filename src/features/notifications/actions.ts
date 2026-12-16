"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import {
  deliverNotification,
  queueNotification,
} from "@/server/notifications/dispatch";
import { resolveStaffChatId } from "@/server/telegram/staff-chat";

export async function sendTestStaffTelegram(message: string) {
  await requireRole(["owner"], "/admin/notifications");
  const chatId = await resolveStaffChatId();
  if (!chatId) throw new Error("NO_STAFF_CHAT");
  const row = await queueNotification({
    channel: "telegram_staff",
    templateKey: "test.staff",
    recipient: chatId,
    payload: { text: message },
    dedupeKey: `test-staff-${Date.now()}`,
  });
  if (row) await deliverNotification(row.id);
  revalidatePath("/admin/notifications");
}

export async function sendTestSms(phone: string, body: string) {
  await requireRole(["owner"], "/admin/notifications");
  const row = await queueNotification({
    channel: "sms",
    templateKey: "test.sms",
    recipient: phone,
    payload: { body },
    dedupeKey: `test-sms-${Date.now()}`,
  });
  if (row) await deliverNotification(row.id);
  revalidatePath("/admin/notifications");
}

export async function retryNotification(notificationId: string) {
  await requireRole(["owner"], "/admin/notifications");
  await deliverNotification(notificationId);
  revalidatePath("/admin/notifications");
}