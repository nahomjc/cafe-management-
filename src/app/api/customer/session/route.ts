import { jsonOk } from "@/lib/api/response";
import { getCustomerSession } from "@/lib/customer-auth/session";

export async function GET() {
  const session = await getCustomerSession();
  return jsonOk({ customer: session });
}