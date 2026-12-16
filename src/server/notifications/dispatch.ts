import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { notifications } from "@/db/schema/misc";
import { getSmsProvider } from "@/server/sms";
import { getTelegramClient } from "@/server/telegram";
import { resolveStaffChatId } from "@/server/telegram/staff-chat";

export async function queueNotification(input: {
  channel: "sms" | "telegram_staff" | "in_app";
  templateKey: string;
  recipient: string;
  payload?: Record<string, unknown>;
  dedupeKey?: string;
}) {
  const [row] = await getDb()
    .insert(notifications)
    .values({
      channel: input.channel,
      templateKey: input.templateKey,
      recipient: input.recipient,
      payload: input.payload ?? null,
      status: "queued",
      dedupeKey: input.dedupeKey ?? null,
    })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}

export async function deliverNotification(notificationId: string) {
  const db = getDb();
  const [n] = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, notificationId))
    .limit(1);
  if (!n || n.status === "sent") return;

  try {
    if (n.channel === "sms") {
      const body =
        typeof n.payload === "object" &&
        n.payload &&
        "body" in n.payload &&
        typeof (n.payload as { body: unknown }).body === "string"
          ? (n.payload as { body: string }).body
          : n.templateKey;
      await getSmsProvider().send({ to: n.recipient, body });
    } else if (n.channel === "telegram_staff") {
      const chatId = n.recipient || (await resolveStaffChatId());
      if (!chatId) throw new Error("NO_STAFF_CHAT");
      const text =
        typeof n.payload === "object" &&
        n.payload &&
        "text" in n.payload &&
        typeof (n.payload as { text: unknown }).text === "string"
          ? (n.payload as { text: string }).text
          : n.templateKey;
      await getTelegramClient().sendMessage({ chatId, text });
    } else {
      await db
        .update(notifications)
        .set({ status: "skipped", updatedAt: new Date() })
        .where(eq(notifications.id, notificationId));
      return;
    }

    await db
      .update(notifications)
      .set({
        status: "sent",
        sentAt: new Date(),
        attempts: n.attempts + 1,
        updatedAt: new Date(),
      })
      .where(eq(notifications.id, notificationId));
  } catch (e) {
    await db
      .update(notifications)
      .set({
        status: "failed",
        attempts: n.attempts + 1,
        lastError: e instanceof Error ? e.message : "SEND_FAILED",
        updatedAt: new Date(),
      })
      .where(eq(notifications.id, notificationId));
    throw e;
  }
}