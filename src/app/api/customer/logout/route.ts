import { jsonOk } from "@/lib/api/response";
import { clearCustomerSessionCookie } from "@/lib/customer-auth/session";

export async function POST() {
  await clearCustomerSessionCookie();
  return jsonOk({ ok: true });
}