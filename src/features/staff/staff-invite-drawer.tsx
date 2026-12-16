"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { StaffRole } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Sheet } from "@/components/ui/sheet";
import {
  createStaffMember,
  type StaffInviteResult,
} from "@/features/staff/actions";
import { StaffInviteResultDialog } from "@/features/staff/staff-invite-result-dialog";
import { mapStaffInviteError, type StaffFormError } from "@/features/staff/staff-form-errors";

const INVITE_FORM_ID = "staff-invite-form";

export function StaffInviteDrawer({
  triggerLabel,
  title,
  description,
  fixedRole,
  className,
  variant = "primary",
  successToast = "Invite sent",
}: {
  triggerLabel: string;
  title: string;
  description: string;
  fixedRole?: Exclude<StaffRole, "owner">;
  className?: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  successToast?: string;
}) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [autoPassword, setAutoPassword] = useState(true);
  const [inviteResult, setInviteResult] = useState<StaffInviteResult | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [formError, setFormError] = useState<StaffFormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  function close() {
    setOpen(false);
    setFormKey((k) => k + 1);
    setAutoPassword(true);
    setFormError(null);
    setSubmitting(false);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (fixedRole) {
      formData.set("role", fixedRole);
    }
    if (autoPassword) {
      formData.set("autoPassword", "on");
    }
    setSubmitting(true);
    try {
      const result = await createStaffMember(formData);
      setInviteResult(result);
      setShowInvite(true);
      close();
      router.refresh();
      toast.success(successToast);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "FAILED";
      const mapped = mapStaffInviteError(msg);
      setFormError(mapped);
      toast.error(mapped.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant={variant}
        className={className}
        onClick={() => setOpen(true)}
      >
        <UserPlus className="mr-2 size-4" aria-hidden />
        {triggerLabel}
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        title={title}
        description={description}
        footer={
          <Button
            type="submit"
            form={INVITE_FORM_ID}
            size="sm"
            variant="primary"
            loading={submitting}
            loadingSkeletonClassName="w-14"
          >
            Save
          </Button>
        }
      >
        <form
          id={INVITE_FORM_ID}
          key={formKey}
          encType="multipart/form-data"
          onSubmit={(e) => void handleSubmit(e)}
          className="flex flex-col gap-4"
        >
          {formError ? (
            <p
              role="alert"
              className="rounded-[var(--radius-md)] border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
            >
              {formError.message}
            </p>
          ) : null}
          <ImageDropzone name="avatar" hint="Rider photo (optional)" />
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Full name
            </label>
            <Input
              name="name"
              placeholder="e.g. Samuel T."
              required
              className="h-10"
              aria-invalid={formError?.field === "name"}
              onChange={() => formError?.field === "name" && setFormError(null)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Phone number
            </label>
            <Input
              name="phone"
              type="tel"
              placeholder="e.g. 0911234567"
              required
              autoComplete="tel"
              className="h-10"
              aria-invalid={formError?.field === "phone"}
              onChange={() => formError?.field === "phone" && setFormError(null)}
            />
            {formError?.field === "phone" ? (
              <p className="mt-1 text-xs text-danger">{formError.message}</p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Username
            </label>
            <Input
              name="username"
              placeholder="e.g. samuel_rider"
              required
              autoCapitalize="off"
              autoCorrect="off"
              className="h-10 font-mono text-sm"
              aria-invalid={formError?.field === "username"}
              onChange={() => formError?.field === "username" && setFormError(null)}
            />
            {formError?.field === "username" ? (
              <p className="mt-1 text-xs text-danger">{formError.message}</p>
            ) : (
              <p className="mt-1 text-[11px] text-text-subtle">
                Sign-in at /login with username and the password below.
              </p>
            )}
          </div>
          {fixedRole ? (
            <input type="hidden" name="role" value={fixedRole} />
          ) : (
            <FormSelect
              name="role"
              required
              placeholder="Role"
              options={[
                { value: "cashier", label: "Cashier" },
                { value: "kitchen", label: "Kitchen" },
                { value: "rider", label: "Rider (cafe biker + rider dashboard)" },
              ]}
              triggerClassName="h-10 w-full"
            />
          )}
          {formError?.field === "role" ? (
            <p className="-mt-2 text-xs text-danger">{formError.message}</p>
          ) : null}
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoPassword}
              onChange={(e) => setAutoPassword(e.target.checked)}
              className="mt-1"
            />
            <span>
              <span className="font-medium">Generate secure password</span>
              <span className="mt-0.5 block text-xs text-text-muted">
                Shown once after invite — share with the biker.
              </span>
            </span>
          </label>
          {!autoPassword ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-text-subtle">
                Initial password
              </label>
              <PasswordInput
                name="password"
                autoComplete="new-password"
                required
                minLength={8}
                className="h-10"
                aria-invalid={formError?.field === "password"}
                onChange={() => formError?.field === "password" && setFormError(null)}
              />
              {formError?.field === "password" ? (
                <p className="mt-1 text-xs text-danger">{formError.message}</p>
              ) : null}
            </div>
          ) : null}
          {!fixedRole ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-text-subtle">
                POS PIN (optional)
              </label>
              <Input name="pin" inputMode="numeric" maxLength={8} className="h-10" />
            </div>
          ) : null}
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Telegram user id (optional)
            </label>
            <Input name="telegramUserId" placeholder="Numeric id" className="h-10" />
          </div>
        </form>
      </Sheet>
      <StaffInviteResultDialog
        open={showInvite}
        onOpenChange={setShowInvite}
        invite={inviteResult}
      />
    </>
  );
}