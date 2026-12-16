import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
import { queryAdminCustomers } from "@/server/admin/queries/customers";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminCustomersPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/customers");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "lastOrderAt:desc",
    filterKeys: ["blocked"],
  });
  const { rows, total } = await queryAdminCustomers(params);

  return (
    <AdminPage title="Customers" description="Phone accounts and order history.">
      <AdminListToolbar
        basePath="/admin/customers"
        params={params}
        searchPlaceholder="Name or phone…"
        sortOptions={[
          { value: "lastOrderAt:desc", label: "Recent order" },
          { value: "name:asc", label: "Name A–Z" },
          { value: "ordersCount:desc", label: "Most orders" },
          { value: "totalSpentSantim:desc", label: "Highest spend" },
        ]}
        filters={[
          {
            key: "blocked",
            label: "Blocked",
            options: [
              { value: "false", label: "Active only" },
              { value: "true", label: "Blocked only" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-right">Orders</th>
              <th className="px-4 py-3 text-right">Spent</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-muted">
                  No customers match.
                </td>
              </tr>
            ) : (
              rows.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border/60 transition-colors hover:bg-surface-2/20"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="font-medium text-text hover:text-accent"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{c.phone}</td>
                  <td className="px-4 py-3 text-right">{c.ordersCount}</td>
                  <td className="px-4 py-3 text-right">{formatETB(c.totalSpentSantim)}</td>
                  <td className="px-4 py-3">
                    {c.isBlocked ? (
                      <Badge tone="danger">Blocked</Badge>
                    ) : (
                      <Badge tone="success">Active</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="inline-flex text-text-muted hover:text-accent"
                      aria-label={`View ${c.name}`}
                    >
                      <ChevronRight className="size-5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>
      <AdminPagination basePath="/admin/customers" params={params} total={total} />
    </AdminPage>
  );
}