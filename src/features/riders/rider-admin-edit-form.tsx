"use client";

import { Input } from "@/components/ui/input";
import { FormSelect } from "@/components/ui/form-select";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import {
  setRiderAvailableAdmin,
  setRiderOfflineAdmin,
  updateRiderAdmin,
} from "@/features/riders/admin-actions";

type BikeOption = { id: string; label: string };

export function RiderAdminEditForm({
  riderId,
  presence,
  phone,
  bikeId,
  isActive,
  commissionPercent,
  avatarUrl,
  bikes,
}: {
  riderId: string;
  presence: string;
  phone: string | null;
  bikeId: string | null;
  isActive: boolean;
  commissionPercent: string | null;
  avatarUrl: string | null;
  bikes: BikeOption[];
}) {
  const onDelivery = presence === "on_delivery";
  const canTogglePresence = !onDelivery;

  return (
    <div className="flex flex-col gap-5">
      {canTogglePresence ? (
        <div className="flex flex-wrap gap-2">
          {presence !== "available" ? (
            <form action={setRiderAvailableAdmin}>
              <input type="hidden" name="riderId" value={riderId} />
              <SubmitButton size="sm" disabled={!isActive}>
                Go online
              </SubmitButton>
            </form>
          ) : null}
          {presence !== "offline" ? (
            <form action={setRiderOfflineAdmin}>
              <input type="hidden" name="riderId" value={riderId} />
              <SubmitButton size="sm" variant="outline">
                Go offline
              </SubmitButton>
            </form>
          ) : null}
        </div>
      ) : (
        <p className="text-xs text-text-muted">
          On delivery — finish the trip before changing availability.
        </p>
      )}

      <form
        action={updateRiderAdmin}
        encType="multipart/form-data"
        className="grid gap-4 border-t border-border pt-5"
      >
        <input type="hidden" name="riderId" value={riderId} />
        <ImageDropzone
          name="avatar"
          existingImageUrl={avatarUrl}
          hint="Rider profile photo"
        />
        <label className="text-sm font-medium text-text-muted">
          Availability
          {onDelivery ? (
            <input type="hidden" name="presence" value="on_delivery" />
          ) : null}
          {onDelivery ? (
            <p className="mt-1 rounded-[var(--radius-md)] border border-border bg-surface-2 px-2 py-1.5 text-sm text-text-muted">
              On delivery
            </p>
          ) : (
            <FormSelect
              className="mt-1"
              name="presence"
              defaultValue={presence}
              options={[
                { value: "offline", label: "Offline" },
                { value: "available", label: "Available (online)" },
              ]}
              triggerClassName="h-9"
            />
          )}
        </label>
        <label className="text-sm font-medium text-text-muted">
          Phone
          <Input
            name="phone"
            className="mt-1 h-9 text-sm"
            defaultValue={phone ?? ""}
            placeholder="+251…"
          />
        </label>
        <label className="text-sm font-medium text-text-muted">
          Wallet share (% of delivery fee)
          <Input
            name="commissionPercent"
            className="mt-1 h-9 text-sm"
            defaultValue={commissionPercent ?? ""}
            placeholder="Use cafe default if empty"
            inputMode="decimal"
          />
        </label>
        <label className="text-sm font-medium text-text-muted">
          Bike
          <FormSelect
            className="mt-1"
            name="bikeId"
            allowEmpty
            emptyLabel="Unassigned"
            defaultValue={bikeId ?? ""}
            options={bikes.map((b) => ({ value: b.id, label: b.label }))}
            triggerClassName="h-9"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-text-muted">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={isActive}
            className="size-4 rounded border-border accent-[var(--accent)]"
          />
          Active rider (can log in and receive offers)
        </label>
        <SubmitButton className="w-full">
          Save changes
        </SubmitButton>
      </form>
    </div>
  );
}