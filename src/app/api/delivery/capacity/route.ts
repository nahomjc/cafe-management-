import { getDb } from "@/db/client";
import { riders } from "@/db/schema/delivery";
import { jsonOk } from "@/lib/api/response";
import { riderCountsForDispatch } from "@/lib/riders/online";
import { getSetting } from "@/lib/settings/get-setting";
import { markStaleRidersOffline } from "@/server/services/dispatch";

export const dynamic = "force-dynamic";

export async function GET() {
  await markStaleRidersOffline();

  const staleMin = await getSetting("rider_stale_minutes");
  const partnerEnabled = await getSetting("partner_couriers_enabled");

  const rows = await getDb().select().from(riders);
  const cafeRidersAvailable = rows.filter((r) =>
    riderCountsForDispatch(r, staleMin, "cafe_bike"),
  ).length;
  const partnerRidersAvailable = rows.filter((r) =>
    riderCountsForDispatch(r, staleMin, "partner"),
  ).length;

  return jsonOk({
    partnerCouriersEnabled: partnerEnabled,
    cafeRidersAvailable,
    partnerRidersAvailable,
    riderStaleMinutes: staleMin,
  });
}