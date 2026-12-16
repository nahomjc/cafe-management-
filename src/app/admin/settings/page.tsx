import { AdminPage } from "@/components/admin/admin-page";
import { requireRole } from "@/lib/auth/session";
import { getAllSettings } from "@/lib/settings/get-setting";
import { AdminSettingsForm } from "@/features/settings/admin-settings-form";

export default async function AdminSettingsPage() {
  await requireRole(["owner"], "/admin/settings");
  const settings = await getAllSettings();

  return (
    <AdminPage
      title="Settings"
      description="Cafe profile, delivery zone, ordering rules, payments, and integrations. Owner-only."
      className="max-w-5xl"
    >
      <AdminSettingsForm settings={settings} />
    </AdminPage>
  );
}