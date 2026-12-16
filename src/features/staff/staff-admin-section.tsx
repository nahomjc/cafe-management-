"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { RowActions } from "@/components/admin/row-actions";
import { UserAvatar } from "@/components/profile/user-avatar";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteStaffMember } from "@/features/staff/actions";
import { CreateStaffDrawer } from "@/features/staff/create-staff-drawer";
import { EditStaffSheet } from "@/features/staff/edit-staff-drawer";
import type { StaffAdminRow } from "@/features/staff/staff-admin-types";

export function StaffAdminSection({
  rows,
  listMeta,
}: {
  rows: StaffAdminRow[];
  listMeta: React.ReactNode;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  const selected = useMemo(
    () => rows.find((r) => r.id === editId) ?? null,
    [rows, editId],
  );

  function requestDelete(row: StaffAdminRow) {
    if (row.role === "owner") {
      toast.error("The owner account cannot be deleted.");
      return;
    }
    confirm({
      title: `Delete ${row.name}?`,
      description: `@${row.username} — this removes their login and cannot be undone.`,
      onConfirm: async () => {
        const fd = new FormData();
        fd.set("userId", row.id);
        try {
          await deleteStaffMember(fd);
          if (editId === row.id) setEditId(null);
          toast.success(`${row.name} removed`);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Could not delete staff member";
          toast.error(msg);
          throw e;
        }
      },
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {listMeta}
        <CreateStaffDrawer />
      </div>
      <AdminTableCard className="mt-4">
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">Staff</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-text-muted">
                  No staff match your filters. Click{" "}
                  <span className="font-medium">Invite staff</span> to add someone.
                </td>
              </tr>
            ) : (
              rows.map((u) => (
                <tr key={u.id} className="border-b border-border/60 hover:bg-surface-2/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={u.name} imageUrl={u.avatarUrl} size="md" />
                      <div className="min-w-0">
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-text-muted">@{u.username}</p>
                        {u.phone ? (
                          <p className="mt-0.5 text-[11px] text-text-subtle">{u.phone}</p>
                        ) : null}
                        {u.telegramUserId ? (
                          <p className="mt-0.5 text-[11px] text-text-subtle">
                            Telegram {u.telegramUserId}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="muted" className="capitalize">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.isActive ? "success" : "muted"}>
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role === "owner" ? (
                      <RowActions onEdit={() => setEditId(u.id)} />
                    ) : (
                      <RowActions
                        onEdit={() => setEditId(u.id)}
                        onDelete={() => requestDelete(u)}
                      />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      <EditStaffSheet
        row={selected}
        open={editId !== null}
        onOpenChange={(open) => {
          if (!open) setEditId(null);
        }}
        onDelete={requestDelete}
      />
      {confirmDialog}
    </>
  );
}

export type { StaffAdminRow } from "@/features/staff/staff-admin-types";