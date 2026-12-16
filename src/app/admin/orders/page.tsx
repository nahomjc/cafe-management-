import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { AdminPage } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminOrders } from "@/server/admin/queries/orders";
import { OrdersAdminList } from "@/features/orders/orders-admin-list";
import { AdminOrderCardsSkeleton } from "@/components/ui/loading-skeletons";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier", "kitchen"], "/admin/orders");
  const sp = await searchParams;
  const params = parseAdminListParams(sp, {
    defaultSort: "createdAt:desc",
    filterKeys: ["status", "type"],
  });
  const { rows, total } = await queryAdminOrders(params);

  return (
    <AdminPage
      title="Orders"
      description="Search by customer, phone, or order number. Filters run on the server."
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/kitchen">Kitchen board</Link>
        </Button>
      }
    >
      <AdminListToolbar
        basePath="/admin/orders"
        params={params}
        searchPlaceholder="Customer, phone, #order…"
        sortOptions={[
          { value: "createdAt:desc", label: "Newest first" },
          { value: "createdAt:asc", label: "Oldest first" },
          { value: "orderNumber:desc", label: "Order # high → low" },
          { value: "totalSantim:desc", label: "Total high → low" },
        ]}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "pending", label: "Pending" },
              { value: "accepted", label: "Accepted" },
              { value: "preparing", label: "Preparing" },
              { value: "ready", label: "Ready" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
            ],
          },
          {
            key: "type",
            label: "Type",
            options: [
              { value: "dine_in", label: "Dine in" },
              { value: "takeaway", label: "Takeaway" },
              { value: "delivery", label: "Delivery" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      <Suspense fallback={<AdminOrderCardsSkeleton />}>
        <OrdersAdminList rows={rows} />
      </Suspense>
      <AdminPagination basePath="/admin/orders" params={params} total={total} />
    </AdminPage>
  );
}