import { jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { declineDeliveryOffer } from "@/server/services/dispatch";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  await declineDeliveryOffer(id, rider.id);
  return jsonOk({ ok: true });
}