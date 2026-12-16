import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { partnerCouriers, riders } from "@/db/schema/delivery";
import { getSetting } from "@/lib/settings/get-setting";

export async function resolveRiderCommissionPercent(
  rider: Pick<
    typeof riders.$inferSelect,
    "commissionPercent" | "partnerCourierId" | "type"
  >,
): Promise<number> {
  if (rider.commissionPercent != null && rider.commissionPercent !== "") {
    const n = Number(rider.commissionPercent);
    if (Number.isFinite(n) && n >= 0 && n <= 100) return n;
  }
  if (rider.partnerCourierId) {
    const [partner] = await getDb()
      .select({ commissionPercent: partnerCouriers.commissionPercent })
      .from(partnerCouriers)
      .where(eq(partnerCouriers.id, rider.partnerCourierId))
      .limit(1);
    if (partner?.commissionPercent != null) {
      const n = Number(partner.commissionPercent);
      if (Number.isFinite(n)) return n;
    }
  }
  return await getSetting("cafe_rider_commission_percent");
}