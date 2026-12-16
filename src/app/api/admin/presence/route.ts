import { getTeamPresenceSnapshot } from "@/server/services/team-presence";
import { jsonError, jsonOk } from "@/lib/api/response";
import { getStaffSession } from "@/lib/auth/session";

export async function GET() {
  const staff = await getStaffSession();
  if (!staff) {
    return jsonError("UNAUTHORIZED", "Staff sign-in required", 401);
  }
  if (staff.role !== "owner" && staff.role !== "cashier") {
    return jsonError("FORBIDDEN", "Owner or cashier only", 403);
  }
  const data = await getTeamPresenceSnapshot();
  return jsonOk(data);
}