import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { acceptDeliveryOffer } from "@/server/services/dispatch";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  try {
    await acceptDeliveryOffer(id, rider.id);
    return jsonOk({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "FAILED";
    if (msg === "ALREADY_ASSIGNED" || msg === "OFFER_EXPIRED") {
      return jsonError(msg, msg, 409);
    }
    return jsonError("FAILED", msg, 400);
  }
}