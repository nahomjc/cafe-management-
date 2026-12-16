import "server-only";
import { getSetting } from "@/lib/settings/get-setting";

export async function resolveStaffChatId(): Promise<string | null> {
  const fromSettings = await getSetting("telegram_staff_chat_id");
  if (fromSettings != null && fromSettings !== 0) {
    return String(fromSettings);
  }
  const env = process.env.TELEGRAM_STAFF_CHAT_ID;
  return env && env.length > 0 ? env : null;
}