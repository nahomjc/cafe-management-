import "server-only";
import { getRiderSession, type RiderSession } from "@/lib/auth/rider-session";
import { jsonError } from "@/lib/api/response";

export async function requireRiderApi():
  Promise<{ ok: true; session: RiderSession } | { ok: false; response: Response }> {
  const session = await getRiderSession();
  if (!session) {
    return {
      ok: false,
      response: jsonError("UNAUTHORIZED", "Rider login required", 401),
    };
  }
  return { ok: true, session };
}