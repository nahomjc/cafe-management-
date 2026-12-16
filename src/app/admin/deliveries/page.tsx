import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminDeliveries } from "@/server/admin/queries/deliveries";
import { AdminLiveDeliveries } from "@/features/admin/admin-live-deliveries";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminDeliveriesPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/deliveries");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "createdAt:desc",
    filterKeys: ["status"],
  });
  const { rows, total } = await queryAdminDeliveries(params);

  return (
    <AdminPage
      title="Delivery dispatch"
      description="Live board plus searchable delivery history (server-side)."
    >
      <AdminLiveDeliveries />
      <AdminListToolbar
        basePath="/admin/deliveries"
        params={params}
        searchPlaceholder="Order # or landmark…"
        sortOptions={[
          { value: "createdAt:desc", label: "Newest first" },
          { value: "createdAt:asc", label: "Oldest first" },
          { value: "orderNumber:desc", label: "Order # high → low" },
        ]}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "awaiting_dispatch", label: "Awaiting dispatch" },
              { value: "offered", label: "Offered" },
              { value: "assigned", label: "Assigned" },
              { value: "picked_up", label: "Picked up" },
              { value: "delivered", label: "Delivered" },
              { value: "failed", label: "Failed" },
              { value: "cancelled", label: "Cancelled" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Rider</th>
              <th className="px-4 py-3">Fee</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-text-muted">
                  No deliveries match your filters.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.deliveryId} className="border-b border-border/60">
                  <td className="px-4 py-3">
                    <p className="font-medium">#{r.orderNumber}</p>
                    <p className="text-xs text-text-muted">{r.landmarkNote}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="muted">{r.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {r.riderName ?? "Unassigned"}
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {formatETB(r.deliveryFeeSantim)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>
      <AdminPagination basePath="/admin/deliveries" params={params} total={total} />
    </AdminPage>
  );
}