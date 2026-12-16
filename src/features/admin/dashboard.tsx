import Link from "next/link";
import { AdminPage } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { DashboardKpis } from "@/features/admin/dashboard-kpis";
import { AdminDashboardChartsLazy } from "@/features/admin/charts/admin-dashboard-charts-lazy";
import { getDashboardAnalytics } from "@/server/admin/queries/dashboard-analytics";

export async function AdminDashboard() {
  const analytics = await getDashboardAnalytics();

  return (
    <AdminPage
      title="Dashboard"
      description="Sales analytics, live pipeline, and payment health — today and the last 7 days."
      actions={
        <>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/reports">Reports</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/pos">Open POS</Link>
          </Button>
        </>
      }
    >
      <DashboardKpis kpis={analytics.kpis} />
      <AdminDashboardChartsLazy
        dailySales={analytics.dailySales}
        orderMix={analytics.orderMix}
        paymentMethods={analytics.paymentMethods}
        hourlyToday={analytics.hourlyToday}
        topItems={analytics.topItems}
        statusCounts={analytics.statusCounts}
        busyHours={analytics.busyHours}
      />
    </AdminPage>
  );
}