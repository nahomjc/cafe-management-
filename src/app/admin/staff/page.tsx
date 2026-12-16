import { requireRole } from "@/lib/auth/session";
import { AdminPage } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminStaff } from "@/server/admin/queries/staff";
import { StaffAdminSection } from "@/features/staff/staff-admin-section";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import type { StaffRole } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminStaffPage({ searchParams }: Props) {
  await requireRole(["owner"], "/admin/staff");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "username:asc",
    filterKeys: ["role", "active"],
  });
  const { rows, total } = await queryAdminStaff(params);

  const staffRows = rows.map((u) => ({
    id: u.id,
    name: u.name,
    username: u.username,
    role: u.role as StaffRole,
    isActive: u.isActive,
    avatarUrl: publicAssetUrl(u.avatarKey),
    phone: u.phone ?? "",
    telegramUserId: u.telegramUserId != null ? String(u.telegramUserId) : "",
  }));

  return (
    <AdminPage
      title="Staff"
      description="Team logins, photos, and Telegram IDs for bot actions."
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
      <StaffAdminSection
        rows={staffRows}
        listMeta={<AdminListMeta total={total} params={params} />}
      />
      <AdminPagination basePath="/admin/staff" params={params} total={total} />
    </AdminPage>
  );
}