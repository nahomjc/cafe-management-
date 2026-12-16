import { jsonOk } from "@/lib/api/response";
import { getCachedPublicMenu } from "@/server/services/menu-cache";

export async function GET() {
  const menu = await getCachedPublicMenu();
  return jsonOk(menu);
}