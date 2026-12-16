"use client";

import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { togglePartnerActiveForm } from "@/features/partners/actions";
import { CreatePartnerCourierDrawer } from "@/features/partners/create-partner-courier-drawer";
import { CreatePartnerRiderDrawer } from "@/features/partners/create-partner-rider-drawer";

export type PartnerCourierRow = {
  id: string;
  name: string;
  commissionPercent: string;
  isActive: boolean;
};

export function PartnersCouriersSection({ partners }: { partners: PartnerCourierRow[] }) {
  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
            Partner couriers
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Enable partners under Settings → Partner bike couriers for checkout and tier-2
            dispatch.
          </p>
        </div>
        <CreatePartnerCourierDrawer className="shrink-0" />
      </div>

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
                  No partner couriers yet. Click <span className="font-medium">Add partner</span>{" "}
                  to create one.
                </td>
              </tr>
            ) : (
              partners.map((p) => (
                <tr key={p.id} className="border-b border-border/60 align-middle">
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
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <CreatePartnerRiderDrawer partnerId={p.id} partnerName={p.name} />
                      <form action={togglePartnerActiveForm}>
                        <input type="hidden" name="partnerId" value={p.id} />
                        <input
                          type="hidden"
                          name="isActive"
                          value={p.isActive ? "false" : "true"}
                        />
                        <SubmitButton size="sm" variant="ghost">
                          {p.isActive ? "Deactivate" : "Activate"}
                        </SubmitButton>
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
  );
}