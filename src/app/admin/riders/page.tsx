import { getDb } from "@/db/client";
import { partnerCouriers } from "@/db/schema/delivery";
import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminRiders } from "@/server/admin/queries/riders";
import {
  createPartnerCourier,
  createPartnerRider,
  markPayoutPaidForm,
  runCreatePayout,
} from "@/features/partners/actions";
import { PartnerCourierRow } from "@/features/partners/partner-row";
import {
  listRecentPayouts,
  listUnpaidRiderEarnings,
} from "@/server/services/payouts";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminRidersPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/riders");

  const partners = await getDb().select().from(partnerCouriers);
  const unpaid = await listUnpaidRiderEarnings();
  const payouts = await listRecentPayouts();
  const listParams = parseAdminListParams(await searchParams, {
    defaultSort: "name:asc",
    filterKeys: ["presence", "type"],
  });
  const { rows, total } = await queryAdminRiders(listParams);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        Riders & partners
      </h1>
      <p className="text-sm text-text-muted">
        Enable partner couriers in Settings → Partner bike couriers for checkout
        choice and tier-2 dispatch after timeout.
      </p>

      <Card>
        <CardTitle>Add partner courier</CardTitle>
        <form action={createPartnerCourier} className="mt-3 flex flex-wrap gap-2">
          <Input name="name" placeholder="Company name" required />
          <Input
            name="commissionPercent"
            placeholder="Commission %"
            defaultValue="10"
          />
          <SubmitButton size="sm">Add partner</SubmitButton>
        </form>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Partner couriers</h2>
        {partners.length === 0 ? (
          <p className="text-sm text-text-muted">No partners yet.</p>
        ) : (
          partners.map((p) => (
            <Card key={p.id}>
              <PartnerCourierRow
                id={p.id}
                name={p.name}
                commissionPercent={String(p.commissionPercent)}
                isActive={p.isActive}
              />
              <form action={createPartnerRider} className="mt-3 flex flex-wrap gap-2">
                <input type="hidden" name="partnerCourierId" value={p.id} />
                <Input name="name" placeholder="Partner rider name" required />
                <SubmitButton size="sm" variant="outline">
                  Add rider
                </SubmitButton>
              </form>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardTitle>Unpaid rider earnings</CardTitle>
        {unpaid.length === 0 ? (
          <p className="mt-2 text-sm text-text-muted">All caught up.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {unpaid.map((u) => (
              <li
                key={u.riderId}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2"
              >
                <span>
                  {u.riderName} ({u.riderType}) · {u.deliveriesCount} trips ·{" "}
                  {formatETB(u.amountSantim)}
                </span>
                <form action={runCreatePayout} className="flex gap-2">
                  <input type="hidden" name="riderId" value={u.riderId} />
                  <input type="hidden" name="periodStart" value="2020-01-01" />
                  <input type="hidden" name="periodEnd" value={today} />
                  <SubmitButton size="sm">Create payout</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardTitle>Recent payouts</CardTitle>
        <ul className="mt-2 space-y-2 text-sm">
          {payouts.map(({ payout, riderName }) => (
            <li
              key={payout.id}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span>
                {riderName}: {formatETB(payout.amountSantim)} ({payout.status})
              </span>
              {payout.status === "pending" && (
                <form action={markPayoutPaidForm}>
                  <input type="hidden" name="payoutId" value={payout.id} />
                  <SubmitButton size="sm" variant="outline">
                    Mark paid
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <h2 className="text-lg font-semibold">All riders</h2>
      <AdminListToolbar
        basePath="/admin/riders"
        params={listParams}
        searchPlaceholder="Rider name…"
        sortOptions={[
          { value: "name:asc", label: "Name A–Z" },
          { value: "name:desc", label: "Name Z–A" },
        ]}
        filters={[
          {
            key: "presence",
            label: "Presence",
            options: [
              { value: "offline", label: "Offline" },
              { value: "available", label: "Available" },
              { value: "on_delivery", label: "On delivery" },
            ],
          },
          {
            key: "type",
            label: "Type",
            options: [
              { value: "cafe_bike", label: "Cafe bike" },
              { value: "partner", label: "Partner" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={listParams} />
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Login</th>
              <th className="px-4 py-3">Bike</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-text-muted">
                  No riders match your filters.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.rider.id} className="border-b border-border/60">
                  <td className="px-4 py-3 font-medium">{r.rider.name}</td>
                  <td className="px-4 py-3">
                    <Badge tone="muted">{r.rider.presence}</Badge>
                    <span className="ml-2 text-xs text-text-muted">{r.rider.type}</span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{r.username ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{r.bikeLabel ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>
      <AdminPagination basePath="/admin/riders" params={listParams} total={total} />
    </div>
  );
}