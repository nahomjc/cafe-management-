"use client";

import Link from "next/link";
import {
  Bike,
  ChefHat,
  LayoutDashboard,
  Receipt,
  Shield,
  User,
} from "lucide-react";
import type { StaffRole } from "@/lib/auth/permissions";
import { AdminTableCard } from "@/components/admin/admin-page";
import { ProfileAvatarUpload } from "@/components/profile/profile-avatar-upload";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLE_META: Record<
  StaffRole,
  { label: string; tone: "preparing" | "success" | "new" | "muted"; Icon: typeof User }
> = {
  owner: { label: "Owner", tone: "preparing", Icon: Shield },
  cashier: { label: "Cashier", tone: "success", Icon: Receipt },
  kitchen: { label: "Kitchen", tone: "new", Icon: ChefHat },
  rider: { label: "Rider", tone: "muted", Icon: Bike },
};

function formatLastSeen(iso: string | null) {
  if (!iso) return "Not seen yet on this device";
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  if (diffMs < 60_000) return "Active just now";
  if (diffMs < 3600_000) {
    const m = Math.floor(diffMs / 60_000);
    return `Last seen ${m} min ago`;
  }
  return `Last seen ${d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })}`;
}

export function AdminProfilePanel({
  name,
  username,
  role,
  avatarUrl,
  lastSeenAt,
  mustChangePassword,
}: {
  name: string;
  username: string;
  role: StaffRole;
  avatarUrl: string | null;
  lastSeenAt: string | null;
  mustChangePassword: boolean;
}) {
  const meta = ROLE_META[role];
  const RoleIcon = meta.Icon;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-start">
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-sm">
        <div
          className="h-24 bg-gradient-to-br from-accent/35 via-accent-soft/40 to-surface-3"
          aria-hidden
        />
        <div className="-mt-14 flex flex-col items-center px-5 pb-6 pt-0">
          <UserAvatar
            name={name}
            imageUrl={avatarUrl}
            size="xl"
            className="ring-4 ring-surface shadow-md"
          />
          <p className="mt-4 text-center font-[family-name:var(--font-heading)] text-xl font-semibold tracking-tight">
            {name}
          </p>
          <p className="mt-0.5 text-sm text-text-muted">@{username}</p>
          <div className="mt-3 flex items-center gap-2">
            <Badge tone={meta.tone} className="capitalize">
              <RoleIcon className="size-3.5 stroke-[2.25]" aria-hidden />
              {meta.label}
            </Badge>
          </div>
          <p className="mt-4 text-center text-xs text-text-subtle">
            {formatLastSeen(lastSeenAt)}
          </p>
          {mustChangePassword ? (
            <p className="mt-3 rounded-[var(--radius-md)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-2 text-center text-xs text-[var(--warning)]">
              Your account must use a new password — contact the owner if you need help.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <AdminTableCard>
          <div className="border-b border-border/80 px-5 py-4">
            <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold">
              Profile photo
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Shown on the team presence board and helps coworkers recognize you at the counter.
            </p>
          </div>
          <div className="p-5 md:p-6">
            <ProfileAvatarUpload
              name={name}
              avatarUrl={avatarUrl}
              uploadUrl="/api/staff/profile/avatar"
              size="lg"
              layout="inline"
            />
          </div>
        </AdminTableCard>

        <AdminTableCard>
          <div className="border-b border-border/80 px-5 py-4">
            <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold">
              Account
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Sign-in details are managed by your cafe administrator.
            </p>
          </div>
          <dl className="divide-y divide-border/80">
            <DetailRow label="Display name" value={name} />
            <DetailRow label="Username" value={`@${username}`} mono />
            <DetailRow label="Role" value={meta.label} />
          </dl>
        </AdminTableCard>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin" className="inline-flex items-center gap-2">
              <LayoutDashboard className="size-4" />
              Dashboard
            </Link>
          </Button>
          {role === "rider" ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/rider">Rider app</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-text-subtle">{label}</dt>
      <dd className={cn("text-sm text-text", mono && "font-mono text-text-muted")}>{value}</dd>
    </div>
  );
}