import { requireRole } from "@/lib/auth/session";
import { ReportsPanel } from "@/features/reports/reports-panel";

export default async function AdminReportsPage() {
  await requireRole(["owner", "cashier"], "/admin/reports");

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        Reports
      </h1>
      <ReportsPanel />
    </div>
  );
}