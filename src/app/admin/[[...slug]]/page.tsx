import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Card, CardTitle } from "@/components/ui/card";
import { canAccessAdminPath } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import { AdminDashboard } from "@/features/admin/dashboard";

const SECTION_PATH: Record<string, string> = {
  "": "/admin",
  dashboard: "/admin",
  orders: "/admin/orders",
  pos: "/admin/pos",
  menu: "/admin/menu",
  inventory: "/admin/inventory",
  expenses: "/admin/expenses",
  reports: "/admin/reports",
  payments: "/admin/payments",
  closings: "/admin/closings",
  deliveries: "/admin/deliveries",
  riders: "/admin/riders",
  customers: "/admin/customers",
  notifications: "/admin/notifications",
  staff: "/admin/staff",
  settings: "/admin/settings",
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const section = slug?.[0] ?? "";
  const pathname = SECTION_PATH[section] ?? "/admin";
  const staff = await requireStaffSession();

  if (staff.role === "kitchen" && (section === "" || section === "dashboard")) {
    redirect("/admin/orders");
  }

  if (!canAccessAdminPath(pathname, staff.role)) {
    redirect("/admin/orders");
  }

  if (section === "" || section === "dashboard") {
    const t = await getTranslations("nav");
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("dashboard")}
        </h1>
        <AdminDashboard />
      </div>
    );
  }

  const t = await getTranslations("nav");
  const title = t(section as Parameters<typeof t>[0]);

  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <p className="mt-2 text-sm text-text-muted">
        Coming soon — see <code className="text-accent">cursor-build-prompt.md</code>.
      </p>
    </Card>
  );
}