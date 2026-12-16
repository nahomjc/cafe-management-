import { jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import {
  escalateDueOffers,
  listOpenOffersForRider,
} from "@/server/services/dispatch";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  await escalateDueOffers();
  const offers = await listOpenOffersForRider(rider.id);
  return jsonOk({ offers });
}