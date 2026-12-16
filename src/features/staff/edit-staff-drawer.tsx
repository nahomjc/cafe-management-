"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/profile/user-avatar";
import { saveStaffAdmin } from "@/features/staff/actions";
import {
  mapStaffSaveError,
  type StaffFormError,
} from "@/features/staff/staff-form-errors";
import type { StaffAdminRow } from "@/features/staff/staff-admin-types";

const FORM_ID = "edit-staff-admin-form";

export function EditStaffSheet({
  row,
  open,
  onOpenChange,
  onDelete,
}: {
  row: StaffAdminRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (row: StaffAdminRow) => void;
}) {
  const [photoKey, setPhotoKey] = useState(0);
  const [formError, setFormError] = useState<StaffFormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  function close() {
    onOpenChange(false);
    setPhotoKey((k) => k + 1);
    setFormError(null);
    setSubmitting(false);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>, userId: string) {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("userId", userId);
    setSubmitting(true);
    try {
      await saveStaffAdmin(formData);
      toast.success("Staff updated");
      setPhotoKey((k) => k + 1);
      setFormError(null);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "FAILED";
      const mapped = mapStaffSaveError(msg);
      setFormError(mapped);
      toast.error(mapped.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!row) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} title="Edit staff" description="">
        <p className="text-sm text-text-muted">Select a staff member.</p>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
        else onOpenChange(true);
      }}
      title={row.name}
      description={`@${row.username} · ${row.role}`}
      footer={
        <>
          <Button
            type="submit"
            form={FORM_ID}
            size="sm"
            variant="primary"
            loading={submitting}
            loadingSkeletonClassName="w-14"
          >
            Save
          </Button>
          {row.role !== "owner" && onDelete ? (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => onDelete(row)}
            >
              Delete
            </Button>
          ) : null}
        </>
      }
    >
      <form
        id={FORM_ID}
        key={`${row.id}-${photoKey}`}
        encType="multipart/form-data"
        onSubmit={(e) => void handleSubmit(e, row.id)}
        className="flex flex-col gap-6"
      >
        <input type="hidden" name="userId" value={row.id} />
        {formError ? (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
          >
            {formError.message}
          </p>
        ) : null}
        <section>
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-text-subtle">
            Profile photo
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <UserAvatar name={row.name} imageUrl={row.avatarUrl} size="lg" />
            <div className="min-w-0 flex-1">
              <ImageDropzone name="avatar" hint="New photo (optional)" />
            </div>
          </div>
        </section>

        <section>
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-text-subtle">
            Role
          </p>
          {row.role === "owner" ? (
            <p className="text-sm text-text-muted">
              Owner — role cannot be changed here.
            </p>
          ) : (
            <>
              <FormSelect
                name="role"
                required
                defaultValue={row.role}
                options={[
                  { value: "cashier", label: "Cashier" },
                  { value: "kitchen", label: "Kitchen" },
                  { value: "rider", label: "Rider" },
                ]}
                triggerClassName="h-10 w-full"
              />
              <p className="mt-1 text-[11px] text-text-subtle">
                Rider links a cafe biker record for the rider dashboard.
              </p>
            </>
          )}
        </section>

        <section>
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-text-subtle">
            Telegram
          </p>
          <label className="mb-1 block text-xs font-medium text-text-subtle">
            Telegram user id
          </label>
          <Input
            name="telegramUserId"
            placeholder="Numeric id"
            defaultValue={row.telegramUserId ?? ""}
            className="h-10"
            aria-invalid={formError?.field === "telegramUserId"}
            onChange={() =>
              formError?.field === "telegramUserId" && setFormError(null)
            }
          />
        </section>

        <section className="flex items-center gap-2 border-t border-border pt-4">
          <Badge tone={row.isActive ? "success" : "muted"}>
            {row.isActive ? "Active" : "Inactive"}
          </Badge>
          <p className="text-xs text-text-muted">
            Use Delete to remove, or deactivate from the list ⋮ menu if needed.
          </p>
        </section>
      </form>
    </Sheet>
  );
}