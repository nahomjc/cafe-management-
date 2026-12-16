import { jsonOk } from "@/lib/api/response";
import { getStaffSession } from "@/lib/auth/session";

export async function GET() {
  const staff = await getStaffSession();
  if (!staff) {
    return jsonOk({ staff: null });
  }
  return jsonOk({
    staff: {
      userId: staff.userId,
      username: staff.username,
      name: staff.name,
      role: staff.role,
      mustChangePassword: staff.mustChangePassword,
    },
  });
}