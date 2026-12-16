import { and, eq, gte, sql } from "drizzle-orm";
import { startOfDay } from "date-fns";
import Link from "next/link";
import { getDb } from "@/db/client";
import { orders, payments } from "@/db/schema/orders";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminPage } from "@/components/admin/admin-page";

export async function AdminDashboard() {
  const from = startOfDay(new Date());
  const db = getDb();

  const [sales] = await db
    .select({
      count: sql<number>`count(*)::int`,
      total: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .where(
      and(eq(orders.status, "completed"), gte(orders.completedAt, from)),
    );

  const [pending] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(eq(orders.status, "pending"));

  const [unverified] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(payments)
    .where(eq(payments.status, "pending_verification"));

  return (
    <AdminPage
      title="Dashboard"
      description="Today at a glance — sales, live orders, and payments needing review."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border/80 bg-surface/90">
          <CardTitle className="text-sm font-medium text-text-muted">
            Today&apos;s sales
          </CardTitle>
          <p className="mt-3 text-3xl font-bold tracking-tight text-accent">
            {formatETB(sales?.total ?? 0)}
          </p>
          <p className="mt-1 text-sm text-text-muted">
            {sales?.count ?? 0} completed orders
          </p>
        </Card>
        <Card className="border-border/80 bg-surface/90">
          <CardTitle className="text-sm font-medium text-text-muted">
            New orders
          </CardTitle>
          <p className="mt-3 text-3xl font-bold">{pending?.count ?? 0}</p>
          <Button asChild className="mt-3" size="sm" variant="outline">
            <Link href="/admin/orders">View orders</Link>
          </Button>
        </Card>
        <Card className="border-border/80 bg-surface/90">
          <CardTitle className="text-sm font-medium text-text-muted">
            Unverified transfers
          </CardTitle>
          <p className="mt-3 text-3xl font-bold">{unverified?.count ?? 0}</p>
          <Button asChild className="mt-3" size="sm" variant="outline">
            <Link href="/admin/payments">Review</Link>
          </Button>
        </Card>
        <Card className="border-border/80 bg-surface/90">
          <CardTitle className="text-sm font-medium text-text-muted">
            Quick links
          </CardTitle>
          <div className="mt-3 flex flex-col gap-2">
            <Button asChild size="sm" variant="secondary">
              <Link href="/admin/pos">Open POS</Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/reports">Reports</Link>
            </Button>
          </div>
        </Card>
      </div>
    </AdminPage>
  );
}