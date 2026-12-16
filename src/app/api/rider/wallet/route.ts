import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { getRiderWallet } from "@/server/services/rider-wallet";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  try {
    const data = await getRiderWallet(auth.session.rider.id);
    return jsonOk(data);
  } catch {
    return jsonError("FAILED", "Could not load wallet", 500);
  }
}