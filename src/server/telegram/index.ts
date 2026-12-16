import "server-only";
import { getServerEnv } from "@/lib/env";
import { fakeTelegramClient } from "./fake";
import { realTelegramClient } from "./real";
import type { TelegramClient } from "./types";

let client: TelegramClient | null = null;

export function getTelegramClient(): TelegramClient {
  if (client) return client;
  const { TELEGRAM_DRIVER } = getServerEnv();
  if (TELEGRAM_DRIVER === "real" && process.env.TELEGRAM_BOT_TOKEN) {
    client = realTelegramClient;
    return client;
  }
  client = fakeTelegramClient;
  return client;
}

export { fakeTelegramClient };
export type { TelegramClient } from "./types";