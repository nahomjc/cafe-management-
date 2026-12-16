import "dotenv/config";
import { Bot } from "grammy";

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN required");
  if (!secret) throw new Error("TELEGRAM_WEBHOOK_SECRET required");
  if (!base) throw new Error("NEXT_PUBLIC_APP_URL or BETTER_AUTH_URL required");

  const url = `${base.replace(/\/$/, "")}/api/telegram/webhook`;
  const bot = new Bot(token);
  await bot.api.setWebhook(url, { secret_token: secret });
  const info = await bot.api.getWebhookInfo();
  console.log("Webhook set to:", url);
  console.log("Telegram reports:", JSON.stringify(info, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});