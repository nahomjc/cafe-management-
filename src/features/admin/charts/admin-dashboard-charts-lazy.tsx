"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/ui/loading-skeletons";
import type { DashboardAnalytics } from "@/lib/admin/dashboard-analytics-types";

const Charts = dynamic(
  () =>
    import("@/features/admin/charts/admin-dashboard-charts").then(
      (m) => m.AdminDashboardCharts,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col gap-6">
        <MapSkeleton heightClass="h-[280px]" />
        <div className="grid gap-6 lg:grid-cols-2">
          <MapSkeleton heightClass="h-[220px]" />
          <MapSkeleton heightClass="h-[220px]" />
        </div>
      </div>
    ),
  },
);

type ChartProps = Pick<
  DashboardAnalytics,
  | "dailySales"
  | "orderMix"
  | "paymentMethods"
  | "hourlyToday"
  | "topItems"
  | "statusCounts"
  | "busyHours"
>;

export function AdminDashboardChartsLazy(props: ChartProps) {
  return <Charts {...props} />;
}