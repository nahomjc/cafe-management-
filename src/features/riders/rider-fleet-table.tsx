"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { RowActions } from "@/components/admin/row-actions";
import { deleteRiderAdmin } from "@/features/riders/admin-actions";
import { RiderPresenceBadge } from "@/features/riders/rider-presence-badge";
import { RiderAdminEditForm } from "@/features/riders/rider-admin-edit-form";
import { UserAvatar } from "@/components/profile/user-avatar";

export type RiderFleetRow = {
  rider: {
    id: string;
    name: string;
    presence: string;
    type: string;
    phone: string | null;
    bikeId: string | null;
    isActive: boolean;
    lastSeenAt: string | null;
    commissionPercent: string | null;
    avatarUrl: string | null;
  };
  username: string | null;
  bikeLabel: string | null;
  bikeIdentifier: string | null;
};

type BikeOption = { id: string; label: string };

function riderTypeLabel(type: string) {
  return type === "partner" ? "Partner" : "Cafe bike";
}

export function RiderFleetTable({
  rows,
  bikes,
  riderStaleMinutes = 5,
}: {
  rows: RiderFleetRow[];
  bikes: BikeOption[];
  riderStaleMinutes?: number;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  function requestDelete(row: RiderFleetRow) {
    const name = row.rider.name;
    confirm({
      title: `Delete ${name}?`,
      description:
        "This cannot be undone. Riders with past deliveries must be deactivated instead.",
      onConfirm: async () => {
        const fd = new FormData();
        fd.set("riderId", row.rider.id);
        try {
          await deleteRiderAdmin(fd);
          if (editId === row.rider.id) setEditId(null);
          toast.success(`${name} removed`);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Could not delete rider";
          toast.error(msg);
          throw e;
        }
      },
    });
  }

  const selected = useMemo(
    () => rows.find((r) => r.rider.id === editId) ?? null,
    [rows, editId],
  );

  return (
    <>
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase tracking-wide text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">Rider</th>
              <th className="px-4 py-3 text-left">Presence</th>
              <th className="px-4 py-3 text-left">Login</th>
              <th className="px-4 py-3 text-left">Bike</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  No riders match your filters.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr
                  key={r.rider.id}
                  className="border-b border-border/60 transition-colors hover:bg-surface-2/30"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={r.rider.name}
                        imageUrl={r.rider.avatarUrl}
                        size="sm"
                      />
                      <p className="font-medium">{r.rider.name}</p>
                    </div>
                    <p className="text-xs text-text-muted">
                      {riderTypeLabel(r.rider.type)}
                      {r.rider.phone ? ` · ${r.rider.phone}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <RiderPresenceBadge
                        presence={r.rider.presence}
                        lastSeenAt={r.rider.lastSeenAt}
                        staleMinutes={riderStaleMinutes}
                      />
                      {!r.rider.isActive ? (
                        <Badge tone="muted">Inactive</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {r.username ? (
                      <span className="font-mono text-xs text-text-muted">
                        @{r.username}
                      </span>
                    ) : (
                      <span className="text-xs text-text-subtle">No account</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {r.bikeLabel ? (
                      <div>
                        <p className="text-sm">{r.bikeLabel}</p>
                        {r.bikeIdentifier ? (
                          <p className="text-xs text-text-muted">{r.bikeIdentifier}</p>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-xs text-text-subtle">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RowActions
                      onEdit={() => setEditId(r.rider.id)}
                      onDelete={() => requestDelete(r)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      <Sheet
        open={editId !== null}
        onOpenChange={(open) => {
          if (!open) setEditId(null);
        }}
        title={selected?.rider.name ?? "Edit rider"}
        description={
          selected
            ? `${riderTypeLabel(selected.rider.type)} · set online status, bike, and contact`
            : undefined
        }
        footer={
          selected ? (
            <>
              <Button type="submit" form="rider-admin-edit-form" size="sm" variant="primary">
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => requestDelete(selected)}
              >
                Delete
              </Button>
            </>
          ) : null
        }
      >
        {selected ? (
          <RiderAdminEditForm
            key={selected.rider.id}
            riderId={selected.rider.id}
            presence={selected.rider.presence}
            phone={selected.rider.phone}
            bikeId={selected.rider.bikeId}
            isActive={selected.rider.isActive}
            commissionPercent={selected.rider.commissionPercent}
            avatarUrl={selected.rider.avatarUrl}
            bikes={bikes}
          />
        ) : null}
      </Sheet>
      {confirmDialog}
    </>
  );
}