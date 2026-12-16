import { timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { telegramUpdates } from "@/db/schema/misc";
import { handleTelegramWebhookUpdate } from "@/server/telegram/bot";
import { processTelegramUpdate } from "@/server/telegram/process-update";
import { getServerEnv } from "@/lib/env";

function verifySecret(header: string | null): boolean {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  if (header.length !== secret.length) return false;
  try {
    return timingSafeEqual(Buffer.from(header), Buffer.from(secret));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const token = request.headers.get("x-telegram-bot-api-secret-token");
  if (!verifySecret(token)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const update = await request.json();
  const updateId = (update as { update_id?: number }).update_id;
  if (updateId == null) {
    return new Response("Bad request", { status: 400 });
  }

  const db = getDb();
  const [seen] = await db
    .select()
    .from(telegramUpdates)
    .where(eq(telegramUpdates.updateId, updateId))
    .limit(1);
  if (seen) {
    return new Response("OK");
  }

  await db.insert(telegramUpdates).values({ updateId });
  try {
    const { TELEGRAM_DRIVER } = getServerEnv();
    if (
      TELEGRAM_DRIVER === "fake" ||
      !process.env.TELEGRAM_BOT_TOKEN
    ) {
      await processTelegramUpdate(update);
    } else {
      await handleTelegramWebhookUpdate(update);
    }
  } catch {
    /* still return 200 so Telegram does not retry forever */
  }
  return new Response("OK");
}