import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orderItems, orders } from "@/db/schema/orders";
import { users } from "@/db/schema/identity";
import { transitionOrder } from "@/server/services/orders";
import type { StaffRole } from "@/lib/auth/permissions";
import { getTelegramClient } from "@/server/telegram";
import { escapeHtml } from "@/server/telegram/escape";
import { resolveStaffChatId } from "@/server/telegram/staff-chat";
import { after } from "next/server";

export async function notifyStaffNewOrder(orderId: string) {
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) return;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .limit(5);

  const chatId = await resolveStaffChatId();
  if (!chatId) return;

  const lines = items
    .map((i) => `${i.quantity}× ${escapeHtml(i.nameSnapshot)}`)
    .join("\n");

  const text = [
    `🆕 <b>New order #${order.orderNumber}</b>`,
    `${escapeHtml(order.type)} · ETB ${(order.totalSantim / 100).toFixed(2)}`,
    lines,
    order.notes ? `Note: ${escapeHtml(order.notes)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  after(async () => {
    try {
      await getTelegramClient().sendMessage({
        chatId,
        text,
        parseMode: "HTML",
        replyMarkup: {
          inline_keyboard: [
            [
              {
                text: "✅ Accept",
                callback_data: `s:acc:${order.id}`,
              },
              {
                text: "❌ Reject",
                callback_data: `s:rej:${order.id}`,
              },
            ],
          ],
        },
      });
    } catch {
      /* notify must not fail order */
    }
  });
}

export async function staffUserFromTelegramId(
  telegramUserId: number,
): Promise<{ userId: string; role: StaffRole } | null> {
  const [row] = await getDb()
    .select()
    .from(users)
    .where(eq(users.telegramUserId, telegramUserId))
    .limit(1);
  if (!row || !row.isActive) return null;
  if (row.role !== "owner" && row.role !== "cashier") return null;
  return { userId: row.id, role: row.role };
}

export async function telegramAcceptOrder(
  orderId: string,
  staffUserId: string,
  role: StaffRole,
) {
  await transitionOrder(orderId, "accepted", {
    type: "user",
    id: staffUserId,
    role,
    note: "Accepted via Telegram",
  });
}

export async function telegramRejectOrder(
  orderId: string,
  staffUserId: string,
  role: StaffRole,
) {
  await transitionOrder(orderId, "rejected", {
    type: "user",
    id: staffUserId,
    role,
    note: "Rejected via Telegram",
  });
  await getDb()
    .update(orders)
    .set({ cancelReason: "Rejected via Telegram staff group" })
    .where(eq(orders.id, orderId));
}