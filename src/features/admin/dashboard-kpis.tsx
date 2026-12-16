import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatETB } from "@/lib/money";
import type { DashboardAnalytics } from "@/lib/admin/dashboard-analytics-types";
import { cn } from "@/lib/utils";

function DeltaBadge({
  today,
  yesterday,
}: {
  today: number;
  yesterday: number;
}) {
  if (yesterday <= 0) {
    return (
      <span className="text-xs text-text-subtle">vs yesterday —</span>
    );
  }
  const pct = Math.round(((today - yesterday) / yesterday) * 100);
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium",
        up ? "text-success" : "text-danger",
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {up ? "+" : ""}
      {pct}% vs yesterday
    </span>
  );
}

export function DashboardKpis({ kpis }: { kpis: DashboardAnalytics["kpis"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="relative overflow-hidden border-border/80 bg-gradient-to-br from-surface to-surface-2/50">
        <div className="absolute right-3 top-3 text-accent/20">
          <Wallet className="size-10" aria-hidden />
        </div>
        <CardTitle className="text-sm font-medium text-text-muted">
          Today&apos;s sales
        </CardTitle>
        <p className="mt-3 text-3xl font-bold tracking-tight text-accent">
          {formatETB(kpis.todaySalesSantim)}
        </p>
        <p className="mt-1 text-sm text-text-muted">
          {kpis.todayOrderCount} completed
          {kpis.avgOrderSantim > 0
            ? ` · avg ${formatETB(kpis.avgOrderSantim)}`
            : ""}
        </p>
        <p className="mt-2">
          <DeltaBadge
            today={kpis.todaySalesSantim}
            yesterday={kpis.yesterdaySalesSantim}
          />
        </p>
      </Card>

      <Card className="border-border/80 bg-surface/90">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-sm font-medium text-text-muted">
              7-day volume
            </CardTitle>
            <p className="mt-3 text-3xl font-bold tracking-tight">
              {formatETB(kpis.weekSalesSantim)}
            </p>
            <p className="mt-1 text-sm text-text-muted">
              {kpis.weekOrderCount} orders
            </p>
          </div>
          <span className="rounded-[var(--radius-md)] bg-accent-soft p-2 text-accent">
            <TrendingUp className="size-5" aria-hidden />
          </span>
        </div>
      </Card>

      <Card className="border-border/80 bg-surface/90">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-sm font-medium text-text-muted">
              New orders
            </CardTitle>
            <p className="mt-3 text-3xl font-bold">{kpis.pendingCount}</p>
            <p className="mt-1 text-sm text-text-muted">Awaiting accept</p>
          </div>
          <span className="rounded-[var(--radius-md)] bg-surface-3 p-2 text-text-muted">
            <ShoppingBag className="size-5" aria-hidden />
          </span>
        </div>
        <Button asChild className="mt-4" size="sm" variant="outline">
          <Link href="/admin/orders">View queue</Link>
        </Button>
      </Card>

      <Card className="border-border/80 bg-surface/90">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-sm font-medium text-text-muted">
              Transfers to verify
            </CardTitle>
            <p className="mt-3 text-3xl font-bold">{kpis.unverifiedPayments}</p>
            <p className="mt-1 text-sm text-text-muted">Telebirr / CBE</p>
          </div>
          <span className="rounded-[var(--radius-md)] bg-info/15 p-2 text-info">
            <CreditCard className="size-5" aria-hidden />
          </span>
        </div>
        <Button asChild className="mt-4" size="sm" variant="outline">
          <Link href="/admin/payments">Review</Link>
        </Button>
      </Card>
    </div>
  );
}