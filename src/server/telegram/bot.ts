import "server-only";
import { Bot } from "grammy";
import {
  staffUserFromTelegramId,
  telegramAcceptOrder,
  telegramRejectOrder,
} from "@/server/telegram/staff-orders";
import { setSetting } from "@/lib/settings/get-setting";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";

let bot: Bot | null = null;

export function getTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  if (!bot) {
    bot = new Bot(token);
    registerHandlers(bot);
  }
  return bot;
}

function registerHandlers(b: Bot) {
  b.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const fromId = ctx.from?.id;
    if (!fromId) return;

    if (data.startsWith("s:acc:") || data.startsWith("s:rej:")) {
      const orderId = data.split(":").slice(2).join(":");
      const staff = await staffUserFromTelegramId(fromId);
      if (!staff) {
        await ctx.answerCallbackQuery({
          text: "Link your staff account first",
          show_alert: true,
        });
        return;
      }
      try {
        if (data.startsWith("s:acc:")) {
          await telegramAcceptOrder(orderId, staff.userId, staff.role);
          await ctx.editMessageText(`✅ Order accepted by staff`);
        } else {
          await telegramRejectOrder(orderId, staff.userId, staff.role);
          await ctx.editMessageText(`❌ Order rejected by staff`);
        }
        await ctx.answerCallbackQuery();
      } catch {
        await ctx.answerCallbackQuery({
          text: "Already done or not allowed",
          show_alert: true,
        });
      }
      return;
    }
    await ctx.answerCallbackQuery();
  });

  b.on("message:text", async (ctx) => {
    const text = ctx.message.text?.trim() ?? "";
  if (text === "/bindgroup" && ctx.chat.type !== "private") {
      const fromId = ctx.from?.id;
      if (!fromId) return;
      const [owner] = await getDb()
        .select()
        .from(users)
        .where(eq(users.telegramUserId, fromId))
        .limit(1);
      if (!owner || owner.role !== "owner") {
        await ctx.reply("Only a linked owner can bind this group.");
        return;
      }
      await setSetting("telegram_staff_chat_id", ctx.chat.id, owner.id);
      await ctx.reply("✅ Staff group bound for alerts.");
    }
  });
}

export async function handleTelegramWebhookUpdate(update: unknown) {
  const b = getTelegramBot();
  if (!b) throw new Error("TELEGRAM_BOT_TOKEN missing");
  await b.init();
  await b.handleUpdate(update as Parameters<Bot["handleUpdate"]>[0]);
}