import "server-only";
import {
  staffUserFromTelegramId,
  telegramAcceptOrder,
  telegramRejectOrder,
} from "@/server/telegram/staff-orders";

type CallbackUpdate = {
  update_id?: number;
  callback_query?: {
    id: string;
    from?: { id: number };
    data?: string;
  };
};

export async function processTelegramUpdate(update: CallbackUpdate) {
  const cq = update.callback_query;
  if (!cq?.data || !cq.from?.id) return;

  const data = cq.data;
  if (!data.startsWith("s:acc:") && !data.startsWith("s:rej:")) return;

  const orderId = data.split(":").slice(2).join(":");
  const staff = await staffUserFromTelegramId(cq.from.id);
  if (!staff) throw new Error("TELEGRAM_USER_NOT_LINKED");

  if (data.startsWith("s:acc:")) {
    await telegramAcceptOrder(orderId, staff.userId, staff.role);
  } else {
    await telegramRejectOrder(orderId, staff.userId, staff.role);
  }
}