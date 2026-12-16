import { requireRole } from "@/lib/auth/session";
import { getAllSettings } from "@/lib/settings/get-setting";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateOwnerSettings } from "@/features/settings/actions";

export default async function AdminSettingsPage() {
  await requireRole(["owner"], "/admin/settings");
  const s = await getAllSettings();

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        Settings
      </h1>
      <Card>
        <CardTitle>Cafe & ordering</CardTitle>
        <form action={updateOwnerSettings} className="mt-3 flex flex-col gap-3">
          <label className="text-sm">
            Cafe name
            <Input name="cafe_name" defaultValue={String(s.cafe_name)} />
          </label>
          <label className="text-sm">
            Phone
            <Input name="cafe_phone" defaultValue={String(s.cafe_phone)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="ordering_paused"
              defaultChecked={Boolean(s.ordering_paused)}
            />
            Pause online ordering
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="auto_accept_orders"
              defaultChecked={Boolean(s.auto_accept_orders)}
            />
            Auto-accept orders
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="sms_enabled"
              defaultChecked={Boolean(s.sms_enabled)}
            />
            SMS enabled
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="partner_couriers_enabled"
              defaultChecked={Boolean(s.partner_couriers_enabled)}
            />
            Partner bike couriers (customer choice + tier-2 dispatch)
          </label>
          <label className="text-sm">
            Min order (ETB)
            <Input
              name="min_order_santim"
              type="number"
              defaultValue={(Number(s.min_order_santim) / 100).toFixed(0)}
            />
          </label>
          <label className="text-sm">
            Opening float (ETB)
            <Input
              name="opening_float_santim"
              type="number"
              step="0.01"
              defaultValue={(Number(s.opening_float_santim) / 100).toFixed(2)}
            />
          </label>
          <label className="text-sm">
            Telebirr display
            <Input
              name="telebirr_account_display"
              defaultValue={String(s.telebirr_account_display)}
            />
          </label>
          <label className="text-sm">
            CBE display
            <Input
              name="cbe_account_display"
              defaultValue={String(s.cbe_account_display)}
            />
          </label>
          <label className="text-sm">
            Telegram staff chat id (or use /bindgroup in group)
            <Input
              name="telegram_staff_chat_id"
              defaultValue={
                s.telegram_staff_chat_id != null
                  ? String(s.telegram_staff_chat_id)
                  : ""
              }
            />
          </label>
          <SubmitButton loadingSkeletonClassName="w-28">Save settings</SubmitButton>
        </form>
      </Card>
    </div>
  );
}