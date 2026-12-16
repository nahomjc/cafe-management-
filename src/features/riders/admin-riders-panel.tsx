import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import type { AdminListParams } from "@/lib/admin/list-params";
import { formatETB } from "@/lib/money";
import {
  createPartnerCourier,
  createPartnerRider,
  markPayoutPaidForm,
  runCreatePayout,
} from "@/features/partners/actions";
import { togglePartnerActiveForm } from "@/features/partners/actions";
import { RiderFleetTable, type RiderFleetRow } from "@/features/riders/rider-fleet-table";
import { CreateCafeRiderDrawer } from "@/features/riders/create-cafe-rider-drawer";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import {
  RidersAdminTabs,
  type RidersAdminTab,
} from "@/features/riders/riders-admin-tabs";
import {
  RiderDeliveryProofsPanel,
  type RiderProofRow,
} from "@/features/riders/rider-delivery-proofs-panel";

type PartnerRow = {
  id: string;
  name: string;
  commissionPercent: string;
  isActive: boolean;
};

type UnpaidRow = {
  riderId: string;
  riderName: string;
  riderType: string;
  deliveriesCount: number;
  amountSantim: number;
};

type PayoutRow = {
  payout: {
    id: string;
    amountSantim: number;
    status: string;
  };
  riderName: string;
};

type BikeOption = { id: string; label: string };

function SectionIntro({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {description ? (
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      ) : null}
    </div>
  );
}

export function AdminRidersPanel({
  activeTab,
  listParams,
  ridersTotal,
  riderRows,
  bikes,
  partners,
  unpaid,
  payouts,
  today,
  riderStaleMinutes,
  deliveryProofs,
}: {
  activeTab: RidersAdminTab;
  listParams: AdminListParams;
  ridersTotal: number;
  riderRows: RiderFleetRow[];
  bikes: BikeOption[];
  partners: PartnerRow[];
  unpaid: UnpaidRow[];
  payouts: PayoutRow[];
  today: string;
  riderStaleMinutes: number;
  deliveryProofs: RiderProofRow[];
}) {
  return (
    <>
      <RidersAdminTabs active={activeTab} listParams={listParams} />

      {activeTab === "riders" ? (
        <div className="mt-6 flex flex-col gap-4">
          <SectionIntro
            title="Delivery fleet"
            description="Cafe bikers and partner riders. Assign bikes in Settings. Presence updates from the rider app."
          />
          <AdminListToolbar
            basePath="/admin/riders"
            params={listParams}
            queryExtras={{ tab: "riders" }}
            searchPlaceholder="Search by name…"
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AdminListMeta total={ridersTotal} params={listParams} />
            <CreateCafeRiderDrawer />
          </div>
          <RiderFleetTable
            rows={riderRows}
            bikes={bikes}
            riderStaleMinutes={riderStaleMinutes}
          />
          <AdminPagination
            basePath="/admin/riders"
            params={listParams}
            total={ridersTotal}
            queryExtras={{ tab: "riders" }}
          />
        </div>
      ) : null}

      {activeTab === "partners" ? (
        <div className="mt-6 flex flex-col gap-6">
          <SectionIntro
            title="Partner couriers"
            description="Enable partners under Settings → Partner bike couriers for checkout and tier-2 dispatch."
          />
          <AdminTableCard>
            <div className="border-b border-border px-4 py-4">
              <p className="text-sm font-semibold">Add partner</p>
              <p className="mt-0.5 text-xs text-text-muted">
                Third-party fleet used when cafe bikers are unavailable.
              </p>
              <form
                action={createPartnerCourier}
                className="mt-4 grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end"
              >
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-subtle">
                    Company name
                  </label>
                  <Input name="name" placeholder="e.g. City Riders PLC" required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-subtle">
                    Commission %
                  </label>
                  <Input
                    name="commissionPercent"
                    placeholder="10"
                    defaultValue="10"
                    inputMode="decimal"
                  />
                </div>
                <SubmitButton size="sm" className="sm:mb-0.5">
                  Add partner
                </SubmitButton>
              </form>
            </div>
          </AdminTableCard>

          <AdminTableCard>
            <AdminTable>
              <thead className="bg-surface-2/80 text-xs uppercase tracking-wide text-text-subtle">
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left">Partner</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {partners.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-text-muted">
                      No partner couriers yet. Add one above.
                    </td>
                  </tr>
                ) : (
                  partners.map((p) => (
                    <tr key={p.id} className="border-b border-border/60 align-top">
                      <td className="px-4 py-4">
                        <p className="font-medium">{p.name}</p>
                        <p className="mt-0.5 text-xs text-text-muted">
                          Commission {p.commissionPercent}%
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge tone={p.isActive ? "success" : "muted"}>
                          {p.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-end gap-3">
                          <form action={togglePartnerActiveForm}>
                            <input type="hidden" name="partnerId" value={p.id} />
                            <input
                              type="hidden"
                              name="isActive"
                              value={p.isActive ? "false" : "true"}
                            />
                            <SubmitButton size="sm" variant="outline">
                              {p.isActive ? "Deactivate" : "Activate"}
                            </SubmitButton>
                          </form>
                          <form
                            action={createPartnerRider}
                            encType="multipart/form-data"
                            className="flex w-full max-w-md flex-col gap-2"
                          >
                            <input type="hidden" name="partnerCourierId" value={p.id} />
                            <ImageDropzone name="avatar" hint="Photo" />
                            <div className="flex flex-wrap items-center gap-2">
                              <Input
                                name="name"
                                placeholder="Partner rider name"
                                required
                                className="h-9 min-w-0 flex-1 text-sm"
                              />
                              <SubmitButton size="sm" variant="outline" className="shrink-0">
                                Add rider
                              </SubmitButton>
                            </div>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </AdminTable>
          </AdminTableCard>
        </div>
      ) : null}

      {activeTab === "proofs" ? (
        <RiderDeliveryProofsPanel rows={deliveryProofs} />
      ) : null}

      {activeTab === "payouts" ? (
        <div className="mt-6 flex flex-col gap-8">
          <section>
            <SectionIntro
              title="Unpaid earnings"
              description="Create a payout batch when you are ready to settle delivery fees."
            />
            <AdminTableCard>
              <AdminTable>
                <thead className="bg-surface-2/80 text-xs uppercase tracking-wide text-text-subtle">
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left">Rider</th>
                    <th className="px-4 py-3 text-left">Trips</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaid.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-text-muted"
                      >
                        All rider earnings are paid up.
                      </td>
                    </tr>
                  ) : (
                    unpaid.map((u) => (
                      <tr
                        key={u.riderId}
                        className="border-b border-border/60 hover:bg-surface-2/30"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">{u.riderName}</p>
                          <p className="text-xs capitalize text-text-muted">
                            {u.riderType.replaceAll("_", " ")}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">{u.deliveriesCount}</td>
                        <td className="px-4 py-3 font-semibold text-accent tabular-nums">
                          {formatETB(u.amountSantim)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <form action={runCreatePayout} className="inline-flex">
                            <input type="hidden" name="riderId" value={u.riderId} />
                            <input type="hidden" name="periodStart" value="2020-01-01" />
                            <input type="hidden" name="periodEnd" value={today} />
                            <SubmitButton size="sm">Create payout</SubmitButton>
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </AdminTable>
            </AdminTableCard>
          </section>

          <section>
            <SectionIntro title="Recent payouts" />
            <AdminTableCard>
              <AdminTable>
                <thead className="bg-surface-2/80 text-xs uppercase tracking-wide text-text-subtle">
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left">Rider</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-text-muted"
                      >
                        No payouts recorded yet.
                      </td>
                    </tr>
                  ) : (
                    payouts.map(({ payout, riderName }) => (
                      <tr
                        key={payout.id}
                        className="border-b border-border/60 hover:bg-surface-2/30"
                      >
                        <td className="px-4 py-3 font-medium">{riderName}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {formatETB(payout.amountSantim)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={payout.status === "paid" ? "success" : "preparing"}
                          >
                            {payout.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {payout.status === "pending" ? (
                            <form action={markPayoutPaidForm} className="inline-flex">
                              <input type="hidden" name="payoutId" value={payout.id} />
                              <SubmitButton size="sm" variant="outline">
                                Mark paid
                              </SubmitButton>
                            </form>
                          ) : (
                            <span className="text-xs text-text-subtle">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </AdminTable>
            </AdminTableCard>
          </section>
        </div>
      ) : null}
    </>
  );
}