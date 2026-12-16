import type { TelegramClient, TelegramSendOpts } from "./types";
import { logger } from "@/lib/logger";

const sent: TelegramSendOpts[] = [];

export const fakeTelegramClient: TelegramClient & {
  getSent(): TelegramSendOpts[];
  clear(): void;
} = {
  name: "fake",
  async sendMessage(opts) {
    sent.push(opts);
    logger.info("Telegram (fake) sendMessage", { chatId: opts.chatId });
    return { messageId: sent.length };
  },
  getSent() {
    return [...sent];
  },
  clear() {
    sent.length = 0;
  },
};