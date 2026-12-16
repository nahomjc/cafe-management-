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
import { OrdersAdminListShell } from "@/features/orders/orders-admin-list-shell";
import { OrdersViewToggle } from "@/features/orders/orders-view-toggle";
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
  const view =
    (typeof sp.view === "string" ? sp.view : sp.view?.[0]) === "compact"
      ? "compact"
      : "cards";
  const queryExtras = view === "compact" ? { view: "compact" } : { view: "cards" };

  return (
    <AdminPage
      title="Orders"
      description="Card view shows customer name and delivery pin on the map. Switch to list for a compact queue."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Suspense fallback={null}>
            <OrdersViewToggle />
          </Suspense>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/kitchen">Kitchen board</Link>
          </Button>
        </div>
      }
    >
      <AdminListToolbar
        basePath="/admin/orders"
        params={params}
        queryExtras={queryExtras}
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
        <OrdersAdminListShell rows={rows} />
      </Suspense>
      <AdminPagination
        basePath="/admin/orders"
        params={params}
        total={total}
        queryExtras={queryExtras}
      />
    </AdminPage>
  );
}