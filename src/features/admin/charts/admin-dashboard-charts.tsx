"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardAnalytics } from "@/lib/admin/dashboard-analytics-types";
import { CHART, santimToEtbLabel } from "@/lib/charts/admin-chart-theme";
import { AdminChartCard } from "@/features/admin/charts/admin-chart-card";
import { ChartTooltipBox } from "@/features/admin/charts/chart-tooltip";
import { BusyHoursHeatmap } from "@/features/reports/busy-hours-heatmap";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = Pick<
  DashboardAnalytics,
  | "dailySales"
  | "orderMix"
  | "paymentMethods"
  | "hourlyToday"
  | "topItems"
  | "statusCounts"
  | "busyHours"
>;

export function AdminDashboardCharts(props: Props) {
  const {
    dailySales,
    orderMix,
    paymentMethods,
    hourlyToday,
    topItems,
    statusCounts,
    busyHours,
  } = props;

  const mixTotal = orderMix.reduce((s, r) => s + r.count, 0) || 1;
  const pieData = orderMix.map((r, i) => ({
    name: r.label,
    value: r.count,
    fill: CHART.series[i % CHART.series.length],
  }));

  const topChartData = [...topItems].reverse().map((r) => ({
    name: r.name,
    revenue: r.revenueSantim,
    units: r.units,
  }));

  const pipelineTotal = statusCounts.reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <AdminChartCard
          className="lg:col-span-2"
          title="Revenue trend"
          description="Completed orders — last 7 days"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySales} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.accent} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={CHART.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: CHART.tick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: CHART.tick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => santimToEtbLabel(Number(v))}
                  width={48}
                />
                <Tooltip
                  content={
                    <ChartTooltipBox
                      valueFormatter={(v, n) =>
                        n === "Orders" ? String(v) : `ETB ${santimToEtbLabel(v)}`
                      }
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="revenueSantim"
                  name="Revenue"
                  stroke={CHART.accent}
                  strokeWidth={2}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminChartCard>

        <AdminChartCard title="Order mix" description="By type · 7 days">
          <div className="h-[280px] w-full">
            {pieData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-text-muted">
                No completed orders yet
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="transparent"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltipBox
                        valueFormatter={(v, n) => {
                          const pct = Math.round((v / mixTotal) * 100);
                          return `${v} orders (${pct}%)`;
                        }}
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 px-2 text-xs text-text-muted">
            {orderMix.map((r, i) => (
              <li key={r.type} className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ background: CHART.series[i % CHART.series.length] }}
                />
                {r.label} · {r.count}
              </li>
            ))}
          </ul>
        </AdminChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminChartCard title="Today by hour" description="All non-rejected orders placed">
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyToday} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: CHART.tick, fontSize: 10 }}
                  interval={2}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: CHART.tick, fontSize: 11 }}
                  width={28}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={
                    <ChartTooltipBox
                      valueFormatter={(v) => `${v} order${v === 1 ? "" : "s"}`}
                    />
                  }
                />
                <Bar
                  dataKey="orders"
                  name="Orders"
                  fill={CHART.accent}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminChartCard>

        <AdminChartCard title="Payment methods" description="Completed · 7 days">
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={paymentMethods}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: CHART.tick, fontSize: 11 }}
                  tickFormatter={(v) => santimToEtbLabel(Number(v))}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  tick={{ fill: CHART.tick, fontSize: 12 }}
                  width={72}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={
                    <ChartTooltipBox
                      valueFormatter={(v, n) =>
                        n === "Orders" ? String(v) : `ETB ${santimToEtbLabel(v)}`
                      }
                    />
                  }
                />
                <Bar dataKey="revenueSantim" name="Revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <AdminChartCard
          className="lg:col-span-2"
          title="Top sellers"
          description="By revenue · 7 days"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/reports">Full report</Link>
            </Button>
          }
        >
          <div className="h-[min(280px,40vh)] w-full min-h-[200px]">
            {topChartData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-text-muted">
                No line items yet
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: CHART.tick, fontSize: 11 }}
                    tickFormatter={(v) => santimToEtbLabel(Number(v))}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: CHART.tick, fontSize: 11 }}
                    width={100}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={
                      <ChartTooltipBox
                        valueFormatter={(v, n) =>
                          n === "Units" ? String(v) : `ETB ${santimToEtbLabel(v)}`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill={CHART.accent}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </AdminChartCard>

        <AdminChartCard title="Live pipeline" description="Open tickets in kitchen & dispatch">
          <div className="flex flex-col gap-3 px-2 py-1">
            {statusCounts.length === 0 ? (
              <p className="text-sm text-text-muted">No active orders right now.</p>
            ) : (
              statusCounts.map((s) => {
                const pct = pipelineTotal > 0 ? (s.count / pipelineTotal) * 100 : 0;
                return (
                  <div key={s.status}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-text-muted">{s.label}</span>
                      <span className="font-semibold tabular-nums">{s.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${Math.max(pct, 6)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
            <Button asChild className="mt-2" size="sm" variant="outline">
              <Link href="/admin/orders">Open orders</Link>
            </Button>
          </div>
        </AdminChartCard>
      </div>

      <AdminChartCard
        title="Busy hours"
        description="Order volume by weekday & hour · 7 days"
        action={
          <Button asChild size="sm" variant="ghost">
            <Link href="/admin/reports">Analytics</Link>
          </Button>
        }
      >
        <BusyHoursHeatmap rows={busyHours} />
      </AdminChartCard>
    </div>
  );
}