import type { SmsProvider, SmsMessage, SmsResult } from "./types";
import { logger } from "@/lib/logger";

export const consoleSmsProvider: SmsProvider = {
  name: "console",
  async send(message: SmsMessage): Promise<SmsResult> {
    logger.info("SMS (console)", {
      to: message.to.replace(/\d{4}$/, "****"),
      reference: message.reference,
      bodyLength: message.body.length,
    });
    return { ok: true, providerMessageId: `console-${Date.now()}` };
  },
};