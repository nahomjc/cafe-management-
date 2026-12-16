import { touchStaffPresence } from "@/server/services/team-presence";
import { jsonError, jsonOk } from "@/lib/api/response";
import { getStaffSession } from "@/lib/auth/session";

/** Browser tab heartbeat while staff use admin / kitchen. */
export async function POST() {
  const staff = await getStaffSession();
  if (!staff) {
    return jsonError("UNAUTHORIZED", "Staff sign-in required", 401);
  }
  await touchStaffPresence(staff.userId);
  return jsonOk({ ok: true, at: new Date().toISOString() });
}