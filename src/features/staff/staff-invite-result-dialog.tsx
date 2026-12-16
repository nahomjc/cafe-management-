"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import type { StaffInviteResult } from "@/features/staff/actions";

function copyText(label: string, value: string) {
  void navigator.clipboard.writeText(value).then(() => {
    toast.success(`${label} copied`);
  });
}

export function StaffInviteResultDialog({
  open,
  onOpenChange,
  invite,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invite: StaffInviteResult | null;
}) {
  if (!invite) return null;

  const loginLines = [
    `Username: ${invite.username}`,
    `Sign-in email: ${invite.email}`,
    `Password: ${invite.password}`,
    `Phone: ${invite.phone}`,
    `Role: ${invite.role}`,
    invite.role === "rider"
      ? "After sign-in they open Rider → My dashboard at /rider"
      : "After sign-in they open Management at /admin",
  ].join("\n");

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Invite sent — save these credentials"
      description="Share once with your team member. The password is not shown again."
      footer={
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => copyText("Invite details", loginLines)}
        >
          <Copy className="mr-2 size-4" />
          Copy all login details
        </Button>
      }
    >
      <dl className="space-y-4 text-sm">
        <InviteRow label="Name / username" value={`@${invite.username}`} />
        <InviteRow label="Sign-in email" value={invite.email} />
        <InviteRow label="Temporary password" value={invite.password} mono highlight />
        <InviteRow label="Phone" value={invite.phone} />
        <InviteRow label="Role" value={invite.role} />
      </dl>
      {invite.role === "rider" ? (
        <p className="mt-4 rounded-[var(--radius-md)] border border-accent/30 bg-accent-soft/40 px-3 py-2 text-xs text-text-muted">
          This person gets one login: staff username + password. After sign-in they use{" "}
          <strong className="text-text">My dashboard</strong> in the menu to open the rider app
          (offers, deliveries, wallet).
        </p>
      ) : null}
    </Sheet>
  );
}

function InviteRow({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-medium uppercase tracking-wide text-text-subtle">{label}</dt>
      <dd className="flex items-center gap-2">
        <span
          className={
            mono
              ? highlight
                ? "font-mono text-base font-semibold text-accent"
                : "font-mono text-sm"
              : "text-sm"
          }
        >
          {value}
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 px-2"
          onClick={() => copyText(label, value)}
        >
          <Copy className="size-3.5" />
        </Button>
      </dd>
    </div>
  );
}