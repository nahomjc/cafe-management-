"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { formatETB } from "@/lib/money";
import { BusyHoursHeatmap } from "@/features/reports/busy-hours-heatmap";
import { ReportsPanelSkeleton } from "@/components/ui/loading-skeletons";

const TABS = [
  { id: "sales", label: "Sales" },
  { id: "best-sellers", label: "Best sellers" },
  { id: "busy-hours", label: "Busy hours" },
  { id: "profit", label: "Profit" },
  { id: "profit-month", label: "Profit / month" },
  { id: "riders", label: "Riders" },
  { id: "ratings", label: "Ratings" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ReportsPanel() {
  const [period, setPeriod] = useState("today");
  const [tab, setTab] = useState<TabId>("sales");
  const [data, setData] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/reports/${tab}?period=${period}`)
      .then((r) => r.json())
      .then((j) => {
        if (active) setData(j.data ?? j);
      });
    return () => {
      active = false;
    };
  }, [period, tab]);

  const loading = data === null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(["today", "7d", "month", "90d"] as const).map((p) => (
          <Button
            key={p}
            size="sm"
            variant={period === p ? "primary" : "outline"}
            onClick={() => {
              setData(null);
              setPeriod(p);
            }}
          >
            {p === "today"
              ? "Today"
              : p === "7d"
                ? "7 days"
                : p === "month"
                  ? "This month"
                  : "90 days"}
          </Button>
        ))}
        <Button size="sm" variant="outline" asChild>
          <a
            href={`/api/admin/reports/${tab}?period=${period}&format=csv`}
            download
          >
            Export CSV
          </a>
        </Button>
      </div>
      <div className="flex flex-wrap gap-1">
        {TABS.map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? "primary" : "ghost"}
            onClick={() => {
              setData(null);
              setTab(t.id);
            }}
          >
            {t.label}
          </Button>
        ))}
      </div>
      {loading ? (
        <ReportsPanelSkeleton />
      ) : (
        <ReportBody tab={tab} data={data} />
      )}
    </div>
  );
}

function ReportBody({ tab, data }: { tab: TabId; data: unknown }) {
  if (!data) return <p className="text-text-muted">No data for this period.</p>;

  if (tab === "busy-hours" && Array.isArray(data)) {
    return (
      <Card>
        <CardTitle>Orders by hour</CardTitle>
        <div className="mt-4">
          <BusyHoursHeatmap rows={data as { weekday: number; hour: number; orders: number }[]} />
        </div>
      </Card>
    );
  }

  if (tab === "profit" && typeof data === "object" && data) {
    const p = data as {
      grossSantim: number;
      expensesSantim: number;
      riderEarningsSantim: number;
      netProfitSantim: number;
      cogsNote: string;
    };
    return (
      <Card>
        <CardTitle>Profit</CardTitle>
        <ul className="mt-3 space-y-1 text-sm">
          <li>Gross sales: {formatETB(p.grossSantim)}</li>
          <li>Expenses: {formatETB(p.expensesSantim)}</li>
          <li>Rider earnings: {formatETB(p.riderEarningsSantim)}</li>
          <li className="font-semibold">Net: {formatETB(p.netProfitSantim)}</li>
        </ul>
        <p className="mt-2 text-xs text-text-muted">{p.cogsNote}</p>
      </Card>
    );
  }

  if (tab === "profit-month" && Array.isArray(data)) {
    return (
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2">
            <tr>
              <th className="px-3 py-2">Month</th>
              <th className="px-3 py-2">Orders</th>
              <th className="px-3 py-2">Gross</th>
            </tr>
          </thead>
          <tbody>
            {(data as { month: string; orderCount: number; grossSantim: number }[]).map(
              (row) => (
                <tr key={row.month} className="border-t border-border">
                  <td className="px-3 py-2">{row.month}</td>
                  <td className="px-3 py-2">{row.orderCount}</td>
                  <td className="px-3 py-2">{formatETB(row.grossSantim)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === "ratings" && typeof data === "object" && data) {
    const r = data as {
      summary?: { avgStars: number; count: number };
      distribution?: { stars: number; count: number }[];
    };
    return (
      <Card>
        <CardTitle>Ratings</CardTitle>
        <p className="mt-2 text-sm">
          Average {r.summary?.avgStars?.toFixed(1) ?? "—"} ({r.summary?.count ?? 0}{" "}
          reviews)
        </p>
        {r.distribution && r.distribution.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {r.distribution.map((d) => (
              <li key={d.stars} className="flex items-center gap-2">
                <span className="w-8">{d.stars}★</span>
                <span
                  className="h-2 rounded bg-accent"
                  style={{
                    width: `${Math.min(100, (d.count / (r.summary?.count || 1)) * 200)}px`,
                  }}
                />
                <span className="text-text-muted">{d.count}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    );
  }

  if (tab === "riders" && Array.isArray(data)) {
    return (
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2">
            <tr>
              {["name", "type", "deliveries", "earningsSantim", "onTimePercent", "avgMinutes"].map(
                (k) => (
                  <th key={k} className="px-3 py-2 font-medium">
                    {k}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {(data as Record<string, unknown>[]).map((row, i) => (
              <tr key={i} className="border-t border-border">
                <td className="px-3 py-2">{String(row.name)}</td>
                <td className="px-3 py-2">{String(row.type)}</td>
                <td className="px-3 py-2">{String(row.deliveries)}</td>
                <td className="px-3 py-2">
                  {formatETB(Number(row.earningsSantim ?? 0))}
                </td>
                <td className="px-3 py-2">
                  {Number(row.onTimePercent ?? 0).toFixed(0)}%
                </td>
                <td className="px-3 py-2">
                  {Number(row.avgMinutes ?? 0).toFixed(1)} min
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const rows =
    Array.isArray(data) ? data : (data as { rows?: unknown[] })?.rows ?? [];

  if (!Array.isArray(rows) || rows.length === 0) {
    return <p className="text-text-muted">No rows for this period.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-2">
          <tr>
            {Object.keys(rows[0] as object).map((k) => (
              <th key={k} className="px-3 py-2 font-medium">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 100).map((row, i) => (
            <tr key={i} className="border-t border-border">
              {Object.values(row as object).map((v, j) => (
                <td key={j} className="px-3 py-2 text-text-muted">
                  {String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}