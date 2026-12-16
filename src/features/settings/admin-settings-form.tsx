import {
  MapPin,
  MessageSquare,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { AdminTableCard } from "@/components/admin/admin-page";
import {
  SettingsField,
  SettingsSectionBody,
  SettingsSectionHeader,
  SettingsToggle,
} from "@/components/admin/settings-field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import type { SETTINGS_DEFAULTS } from "@/lib/settings/defaults";
import { updateOwnerSettings } from "@/features/settings/actions";

type Settings = typeof SETTINGS_DEFAULTS;

export function AdminSettingsForm({ settings: s }: { settings: Settings }) {
  return (
    <form action={updateOwnerSettings} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminTableCard>
          <SettingsSectionHeader
            icon={Store}
            title="Cafe profile"
            description="Shown to customers and on receipts."
          />
          <SettingsSectionBody>
            <SettingsField label="Cafe name" htmlFor="cafe_name">
              <Input
                id="cafe_name"
                name="cafe_name"
                defaultValue={String(s.cafe_name)}
                placeholder="Barachiel Cafe"
              />
            </SettingsField>
            <SettingsField
              label="Phone"
              hint="Optional — for support calls from tracking links."
              htmlFor="cafe_phone"
            >
              <Input
                id="cafe_phone"
                name="cafe_phone"
                type="tel"
                defaultValue={String(s.cafe_phone)}
                placeholder="+251 …"
              />
            </SettingsField>
            <SettingsField
              label="Landmark / area"
              hint="Helps staff orient delivery zones."
              htmlFor="cafe_landmark"
            >
              <Input
                id="cafe_landmark"
                name="cafe_landmark"
                defaultValue={String(s.cafe_landmark)}
              />
            </SettingsField>
          </SettingsSectionBody>
        </AdminTableCard>

        <AdminTableCard>
          <SettingsSectionHeader
            icon={MapPin}
            title="Delivery anchor"
            description="Distance and fees are calculated from this point."
          />
          <SettingsSectionBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsField label="Latitude" htmlFor="cafe_lat">
                <Input
                  id="cafe_lat"
                  name="cafe_lat"
                  type="number"
                  step="any"
                  defaultValue={String(s.cafe_lat)}
                />
              </SettingsField>
              <SettingsField label="Longitude" htmlFor="cafe_lng">
                <Input
                  id="cafe_lng"
                  name="cafe_lng"
                  type="number"
                  step="any"
                  defaultValue={String(s.cafe_lng)}
                />
              </SettingsField>
            </div>
            <SettingsField
              label="Max delivery distance (km)"
              hint="Road-adjusted distance cap for checkout."
              htmlFor="max_delivery_km"
            >
              <Input
                id="max_delivery_km"
                name="max_delivery_km"
                type="number"
                step="0.1"
                min={0}
                defaultValue={String(s.max_delivery_km)}
              />
            </SettingsField>
          </SettingsSectionBody>
        </AdminTableCard>

        <AdminTableCard className="lg:col-span-2">
          <SettingsSectionHeader
            icon={ShoppingBag}
            title="Ordering"
            description="Control how online orders flow into the kitchen."
          />
          <SettingsSectionBody className="gap-3">
            <div className="grid gap-3 md:grid-cols-2">
              <SettingsToggle
                name="ordering_paused"
                label="Pause online ordering"
                description="Customers can browse but cannot check out."
                defaultChecked={Boolean(s.ordering_paused)}
              />
              <SettingsToggle
                name="auto_accept_orders"
                label="Auto-accept orders"
                description="Skip manual accept for new tickets."
                defaultChecked={Boolean(s.auto_accept_orders)}
              />
            </div>
            <div className="grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
              <SettingsField
                label="Minimum order (ETB)"
                htmlFor="min_order_santim"
              >
                <Input
                  id="min_order_santim"
                  name="min_order_santim"
                  type="number"
                  min={0}
                  defaultValue={(Number(s.min_order_santim) / 100).toFixed(0)}
                />
              </SettingsField>
              <SettingsField
                label="Opening float (ETB)"
                hint="Counted at end-of-day reconciliation."
                htmlFor="opening_float_santim"
              >
                <Input
                  id="opening_float_santim"
                  name="opening_float_santim"
                  type="number"
                  step="0.01"
                  min={0}
                  defaultValue={(Number(s.opening_float_santim) / 100).toFixed(2)}
                />
              </SettingsField>
            </div>
          </SettingsSectionBody>
        </AdminTableCard>

        <AdminTableCard>
          <SettingsSectionHeader
            icon={Truck}
            title="Dispatch"
            description="Riders and partner escalation."
          />
          <SettingsSectionBody className="gap-3">
            <SettingsToggle
              name="partner_couriers_enabled"
              label="Partner bike couriers"
              description="Let customers choose partners; tier-2 dispatch when cafe bikes are busy."
              defaultChecked={Boolean(s.partner_couriers_enabled)}
            />
            <SettingsToggle
              name="sms_enabled"
              label="SMS notifications"
              description="Requires SMS provider configuration."
              defaultChecked={Boolean(s.sms_enabled)}
            />
          </SettingsSectionBody>
        </AdminTableCard>

        <AdminTableCard>
          <SettingsSectionHeader
            icon={Wallet}
            title="Payment display"
            description="Account labels shown at checkout (not secrets)."
          />
          <SettingsSectionBody>
            <SettingsField label="Telebirr" htmlFor="telebirr_account_display">
              <Input
                id="telebirr_account_display"
                name="telebirr_account_display"
                defaultValue={String(s.telebirr_account_display)}
              />
            </SettingsField>
            <SettingsField label="CBE" htmlFor="cbe_account_display">
              <Input
                id="cbe_account_display"
                name="cbe_account_display"
                defaultValue={String(s.cbe_account_display)}
              />
            </SettingsField>
          </SettingsSectionBody>
        </AdminTableCard>

        <AdminTableCard className="lg:col-span-2">
          <SettingsSectionHeader
            icon={MessageSquare}
            title="Telegram"
            description="Staff group alerts for new orders and kitchen updates."
          />
          <SettingsSectionBody>
            <SettingsField
              label="Staff group chat ID"
              hint="Optional if you use /bindgroup in the staff Telegram group."
              htmlFor="telegram_staff_chat_id"
            >
              <Input
                id="telegram_staff_chat_id"
                name="telegram_staff_chat_id"
                inputMode="numeric"
                placeholder="-100…"
                defaultValue={
                  s.telegram_staff_chat_id != null
                    ? String(s.telegram_staff_chat_id)
                    : ""
                }
              />
            </SettingsField>
          </SettingsSectionBody>
        </AdminTableCard>
      </div>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <div className="flex w-full items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-border/80 bg-surface/95 px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:w-auto sm:min-w-[320px]">
          <p className="hidden text-xs text-text-muted sm:block">
            Changes apply after you save.
          </p>
          <SubmitButton size="lg" className="w-full sm:w-auto">
            Save settings
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}