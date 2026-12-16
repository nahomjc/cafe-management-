import { revalidateTag } from "next/cache";
import { jsonError, jsonOk } from "@/lib/api/response";

function authorized(req: Request): boolean {
  const secret =
    process.env.E2E_HOOK_SECRET ??
    process.env.CRON_SECRET ??
    process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

/** Clears Next cache tags after DB seed during Playwright setup. */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return jsonError("FORBIDDEN", "Not available", 404);
  }
  if (!authorized(req)) {
    return jsonError("UNAUTHORIZED", "Invalid secret", 401);
  }
  revalidateTag("menu", { expire: 0 });
  return jsonOk({ revalidated: ["menu"] });
}