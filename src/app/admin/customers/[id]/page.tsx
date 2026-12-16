import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import { getAdminCustomerDetail } from "@/server/admin/queries/customers";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/profile/user-avatar";
import { CustomerBlockControls } from "@/features/customers/customer-block-controls";
import { CustomerNotesForm } from "@/features/customers/customer-notes-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

function formatWhen(d: Date | null) {
  if (!d) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminCustomerDetailPage({ params }: Props) {
  await requireRole(["owner", "cashier"], "/admin/customers");
  const { id } = await params;
  const data = await getAdminCustomerDetail(id);
  if (!data) notFound();

  const { customer, addresses, recentOrders } = data;
  const avatarUrl = publicAssetUrl(customer.avatarKey);
  const hasPassword = Boolean(customer.passwordHash);

  return (
    <AdminPage
      title={customer.name}
      description={`Customer since ${formatWhen(customer.createdAt)}`}
      className="max-w-5xl"
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/customers" className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            All customers
          </Link>
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)] lg:items-start">
        <div className="flex flex-col gap-6">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface/80 p-5">
            <div className="flex flex-wrap items-start gap-4">
              <UserAvatar name={customer.name} imageUrl={avatarUrl} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
                    {customer.name}
                  </h2>
                  {customer.isBlocked ? (
                    <Badge tone="danger">Blocked</Badge>
                  ) : (
                    <Badge tone="success">Active</Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-text-muted">{customer.phone}</p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-text-subtle">
                      Orders
                    </dt>
                    <dd className="mt-0.5 font-medium tabular-nums">{customer.ordersCount}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-text-subtle">
                      Lifetime spend
                    </dt>
                    <dd className="mt-0.5 font-medium text-accent tabular-nums">
                      {formatETB(customer.totalSpentSantim)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-text-subtle">
                      Last order
                    </dt>
                    <dd className="mt-0.5">{formatWhen(customer.lastOrderAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-text-subtle">
                      Sign-in
                    </dt>
                    <dd className="mt-0.5">
                      {hasPassword ? "Password set" : "Phone / checkout only"}
                    </dd>
                  </div>
                  {customer.telegramUserId != null ? (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-text-subtle">
                        Telegram
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs">{customer.telegramUserId}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </div>

          <AdminTableCard>
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm font-semibold">Recent orders</p>
            </div>
            <AdminTable>
              <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left">Order</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-text-muted">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((o) => (
                    <tr key={o.id} className="border-b border-border/60">
                      <td className="px-4 py-3">
                        <span className="font-medium">#{o.orderNumber}</span>
                        <p className="text-[11px] text-text-subtle">
                          {formatWhen(o.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize text-text-muted">
                        {o.type.replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="muted" className="capitalize">
                          {o.status.replaceAll("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatETB(o.totalSantim)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </AdminTable>
          </AdminTableCard>

          {addresses.length > 0 ? (
            <AdminTableCard>
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-semibold">Saved addresses</p>
              </div>
              <ul className="divide-y divide-border/80">
                {addresses.map((a) => (
                  <li key={a.id} className="px-4 py-3 text-sm">
                    <p className="font-medium">
                      {a.label ?? "Address"}
                      {a.isDefault ? (
                        <Badge tone="preparing" className="ml-2">
                          Default
                        </Badge>
                      ) : null}
                    </p>
                    <p className="mt-1 text-text-muted">{a.landmarkNote}</p>
                    {a.lat && a.lng ? (
                      <p className="mt-0.5 text-xs text-text-subtle">
                        {a.lat}, {a.lng}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </AdminTableCard>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          <CustomerBlockControls
            customerId={customer.id}
            isBlocked={customer.isBlocked}
            name={customer.name}
          />
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface/80 p-5">
            <p className="mb-3 text-sm font-medium">Staff notes</p>
            <CustomerNotesForm
              customerId={customer.id}
              defaultNotes={customer.notes ?? ""}
            />
          </div>
        </aside>
      </div>
    </AdminPage>
  );
}