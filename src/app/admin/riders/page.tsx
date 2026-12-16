import { getDb } from "@/db/client";
import { bikes, partnerCouriers } from "@/db/schema/delivery";
import { asc, eq } from "drizzle-orm";
import { requireRole } from "@/lib/auth/session";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { AdminPage } from "@/components/admin/admin-page";
import { queryAdminRiders } from "@/server/admin/queries/riders";
import { AdminRidersPanel } from "@/features/riders/admin-riders-panel";
import type { RidersAdminTab } from "@/features/riders/riders-admin-tabs";
import {
  listRecentPayouts,
  listUnpaidRiderEarnings,
} from "@/server/services/payouts";
import { getSetting } from "@/lib/settings/get-setting";
import { markStaleRidersOffline } from "@/server/services/dispatch";
import { listRiderDeliveryProofsForAdmin } from "@/server/services/rider-wallet";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function parseTab(sp: Record<string, string | string[] | undefined>): RidersAdminTab {
  const raw = sp.tab;
  const tab = Array.isArray(raw) ? raw[0] : raw;
  if (tab === "partners" || tab === "payouts" || tab === "proofs") return tab;
  return "riders";
}

export default async function AdminRidersPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/riders");

  const sp = await searchParams;
  const activeTab = parseTab(sp);
  const listParams = parseAdminListParams(sp, {
    defaultSort: "name:asc",
    filterKeys: ["presence", "type"],
  });

  const db = getDb();
  const partners = await db.select().from(partnerCouriers);
  const bikeOptions = await db
    .select({ id: bikes.id, label: bikes.label })
    .from(bikes)
    .where(eq(bikes.isActive, true))
    .orderBy(asc(bikes.label));
  const unpaid = await listUnpaidRiderEarnings();
  const payouts = await listRecentPayouts();
  await markStaleRidersOffline();
  const riderStaleMinutes = await getSetting("rider_stale_minutes");
  const { rows, total } = await queryAdminRiders(listParams);
  const deliveryProofs = await listRiderDeliveryProofsForAdmin(40);

  const today = new Date().toISOString().slice(0, 10);

  const partnerRows = partners.map((p) => ({
    id: p.id,
    name: p.name,
    commissionPercent: String(p.commissionPercent),
    isActive: p.isActive,
  }));

  return (
    <AdminPage
      title="Riders & delivery"
      description="Fleet presence, partner couriers, and rider payouts — aligned with dispatch and live delivery maps."
    >
      <AdminRidersPanel
        activeTab={activeTab}
        listParams={listParams}
        ridersTotal={total}
        bikes={bikeOptions}
        riderRows={rows.map((r) => ({
          rider: {
            id: r.rider.id,
            name: r.rider.name,
            presence: r.rider.presence,
            type: r.rider.type,
            phone: r.rider.phone,
            bikeId: r.rider.bikeId,
            isActive: r.rider.isActive,
            lastSeenAt: r.rider.lastSeenAt?.toISOString() ?? null,
            commissionPercent:
              r.rider.commissionPercent != null
                ? String(r.rider.commissionPercent)
                : null,
            avatarUrl: publicAssetUrl(r.rider.avatarKey),
          },
          username: r.username,
          bikeLabel: r.bikeLabel,
          bikeIdentifier: r.bikeIdentifier,
        }))}
        partners={partnerRows}
        unpaid={unpaid}
        payouts={payouts}
        today={today}
        riderStaleMinutes={riderStaleMinutes}
        deliveryProofs={deliveryProofs}
      />
    </AdminPage>
  );
}