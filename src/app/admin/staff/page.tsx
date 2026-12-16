import { requireRole } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminStaff } from "@/server/admin/queries/staff";
import {
  updateStaffTelegram,
  toggleStaffActive,
} from "@/features/staff/actions";
import { StaffAvatarForm } from "@/features/staff/staff-avatar-form";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminStaffPage({ searchParams }: Props) {
  await requireRole(["owner"], "/admin/staff");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "username:asc",
    filterKeys: ["role", "active"],
  });
  const { rows, total } = await queryAdminStaff(params);

  return (
    <AdminPage
      title="Staff"
      description="Telegram IDs for group bot actions. Search and filters use the database."
    >
      <AdminListToolbar
        basePath="/admin/staff"
        params={params}
        searchPlaceholder="Name, username, email…"
        sortOptions={[
          { value: "username:asc", label: "Username A–Z" },
          { value: "name:asc", label: "Name A–Z" },
          { value: "role:asc", label: "Role" },
        ]}
        filters={[
          {
            key: "role",
            label: "Role",
            options: [
              { value: "owner", label: "Owner" },
              { value: "cashier", label: "Cashier" },
              { value: "kitchen", label: "Kitchen" },
              { value: "rider", label: "Rider" },
            ],
          },
          {
            key: "active",
            label: "Active",
            options: [
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">Staff</th>
              <th className="px-4 py-3 text-left">Photo</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Telegram</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-border/60">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-text-muted">@{u.username}</p>
                </td>
                <td className="px-4 py-3 align-top">
                  <StaffAvatarForm
                    userId={u.id}
                    name={u.name}
                    avatarUrl={publicAssetUrl(u.avatarKey)}
                  />
                </td>
                <td className="px-4 py-3">
                  <Badge tone="muted">{u.role}</Badge>
                </td>
                <td className="px-4 py-3">
                  <form action={updateStaffTelegram} className="flex flex-wrap gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <Input
                      name="telegramUserId"
                      placeholder="Telegram user id"
                      defaultValue={
                        u.telegramUserId != null ? String(u.telegramUserId) : ""
                      }
                      className="h-8 max-w-[160px] text-xs"
                    />
                    <SubmitButton size="sm" variant="outline">
                      Save
                    </SubmitButton>
                  </form>
                </td>
                <td className="px-4 py-3 text-right">
                  <form action={toggleStaffActive}>
                    <input type="hidden" name="userId" value={u.id} />
                    <input
                      type="hidden"
                      name="isActive"
                      value={u.isActive ? "false" : "true"}
                    />
                    <SubmitButton size="sm" variant="ghost">
                      {u.isActive ? "Deactivate" : "Activate"}
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </AdminTableCard>
      <AdminPagination basePath="/admin/staff" params={params} total={total} />
    </AdminPage>
  );
}