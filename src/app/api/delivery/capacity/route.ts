import { and, eq, gte, isNull, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import { riders } from "@/db/schema/delivery";
import { jsonOk } from "@/lib/api/response";
import { getSetting } from "@/lib/settings/get-setting";

export const dynamic = "force-dynamic";

export async function GET() {
  const staleMin = await getSetting("rider_stale_minutes");
  const cutoff = new Date(Date.now() - staleMin * 60_000);
  const partnerEnabled = await getSetting("partner_couriers_enabled");

  const cafeRows = await getDb()
    .select({ id: riders.id })
    .from(riders)
    .where(
      and(
        eq(riders.type, "cafe_bike"),
        eq(riders.isActive, true),
        eq(riders.presence, "available"),
        or(isNull(riders.lastSeenAt), gte(riders.lastSeenAt, cutoff)),
      ),
    );

  return jsonOk({
    partnerCouriersEnabled: partnerEnabled,
    cafeRidersAvailable: cafeRows.length,
  });
}