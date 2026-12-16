import { resolveStaffLoginEmail } from "@/server/services/staff-login";
import { jsonError, jsonOk } from "@/lib/api/response";

export async function POST(req: Request) {
  let body: { identifier?: string };
  try {
    body = (await req.json()) as { identifier?: string };
  } catch {
    return jsonError("INVALID_BODY", "Expected JSON body", 400);
  }
  const identifier = String(body?.identifier ?? "").trim();
  if (!identifier) {
    return jsonError("VALIDATION", "Enter username or phone", 400);
  }
  const email = await resolveStaffLoginEmail(identifier);
  if (!email) {
    return jsonError("NOT_FOUND", "Unknown staff login", 404);
  }
  return jsonOk({ email });
}