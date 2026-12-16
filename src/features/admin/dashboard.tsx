import Link from "next/link";
import { AdminPage } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { DashboardKpis } from "@/features/admin/dashboard-kpis";
import { AdminDashboardChartsLazy } from "@/features/admin/charts/admin-dashboard-charts-lazy";
import { getDashboardAnalytics } from "@/server/admin/queries/dashboard-analytics";
import { TeamPresencePanel } from "@/features/admin/team-presence-panel";
import { requireStaffSession } from "@/lib/auth/session";

export async function AdminDashboard() {
  const staff = await requireStaffSession();
  const analytics = await getDashboardAnalytics();
  const showPresence = staff.role === "owner" || staff.role === "cashier";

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
      {showPresence ? <TeamPresencePanel variant="dashboard" /> : null}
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