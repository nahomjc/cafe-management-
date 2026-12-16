"use client";

import { useState } from "react";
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
import { Sheet } from "@/components/ui/sheet";
import {
  createStaffMember,
  type StaffInviteResult,
} from "@/features/staff/actions";
import { StaffInviteResultDialog } from "@/features/staff/staff-invite-result-dialog";
import { cn } from "@/lib/utils";

const INVITE_FORM_ID = "staff-invite-form";

function mapCreateError(msg: string) {
  if (msg === "INVALID_USERNAME") {
    return "Username: 3–32 chars, lowercase letters, numbers, underscore";
  }
  if (msg === "USERNAME_TAKEN") return "Username already in use";
  if (msg === "WEAK_PASSWORD") return "Password must be at least 8 characters";
  if (msg === "INVALID_ROLE") return "Choose a valid role";
  if (msg === "INVALID_PHONE") return "Enter a valid phone number (9–15 digits)";
  return "Could not send invite";
}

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
  const router = useRouter();

  function close() {
    setOpen(false);
    setFormKey((k) => k + 1);
    setAutoPassword(true);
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
          <Button type="submit" form={INVITE_FORM_ID} size="sm" variant="primary">
            Save
          </Button>
        }
      >
        <form
          id={INVITE_FORM_ID}
          key={formKey}
          encType="multipart/form-data"
          action={async (formData) => {
            try {
              if (fixedRole) {
                formData.set("role", fixedRole);
              }
              if (autoPassword) {
                formData.set("autoPassword", "on");
              }
              const result = await createStaffMember(formData);
              setInviteResult(result);
              setShowInvite(true);
              close();
              router.refresh();
              toast.success(successToast);
            } catch (e) {
              const msg = e instanceof Error ? e.message : "FAILED";
              toast.error(mapCreateError(msg));
            }
          }}
          className="flex flex-col gap-4"
        >
          <ImageDropzone name="avatar" hint="Rider photo (optional)" />
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Full name
            </label>
            <Input name="name" placeholder="e.g. Samuel T." required className="h-10" />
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
            />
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
            />
            <p className="mt-1 text-[11px] text-text-subtle">
              Sign-in at /login with username and the password below.
            </p>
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
              <Input
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className="h-10"
              />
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