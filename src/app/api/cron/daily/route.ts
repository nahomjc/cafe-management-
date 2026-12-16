import { authorizeCron } from "@/lib/cron-auth";
import { jsonError, jsonOk } from "@/lib/api/response";
import { getTelegramClient } from "@/server/telegram";

export async function GET(request: Request) {
  return runDaily(request);
}

export async function POST(request: Request) {
  return runDaily(request);
}

async function runDaily(request: Request) {
  if (!authorizeCron(request)) {
    return jsonError("UNAUTHORIZED", "Invalid cron secret", 401);
  }

  try {
    await getTelegramClient().sendMessage({
      chatId: "staff",
      text: "📋 Daily reminder: verify transfers and close the day when ready.",
    });
  } catch {
    /* optional telegram */
  }

  return jsonOk({ ok: true });
}