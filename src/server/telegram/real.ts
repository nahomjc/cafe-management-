import "server-only";
import { getTelegramBot } from "@/server/telegram/bot";
import type { TelegramClient, TelegramSendOpts } from "./types";

export const realTelegramClient: TelegramClient = {
  name: "real",
  async sendMessage(opts: TelegramSendOpts) {
    const bot = getTelegramBot();
    if (!bot) throw new Error("TELEGRAM_BOT_TOKEN not configured");
    const result = await bot.api.sendMessage(opts.chatId, opts.text, {
      parse_mode: opts.parseMode,
      reply_markup: opts.replyMarkup as never,
    });
    return { messageId: result.message_id };
  },
};