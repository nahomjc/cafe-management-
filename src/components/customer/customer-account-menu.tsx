"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bike,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { usernameFromStaffEmail } from "@/lib/auth/staff-email";
import { useCustomerSession } from "@/features/customer/use-customer-session";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { isCustomerChromeHidden } from "@/lib/customer-chrome";
import { UserAvatar } from "@/components/profile/user-avatar";
import { useStaffSession } from "@/features/staff/use-staff-session";
import { canAccessAdminPath } from "@/lib/auth/permissions";

export function CustomerAccountMenu({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, loading, refresh, setCustomer } = useCustomerSession();
  const { data: staffAuth, isPending: staffAuthPending } = authClient.useSession();
  const { staff: staffProfile, loading: staffProfileLoading } = useStaffSession();
  const staffUsername = staffAuth?.user?.email
    ? usernameFromStaffEmail(staffAuth.user.email)
    : null;

  if (isCustomerChromeHidden(pathname ?? "")) {
    return null;
  }

  if (loading || staffAuthPending || (staffUsername && staffProfileLoading)) {
    return <Skeleton className={cn("h-9 w-9 rounded-full", className)} />;
  }

  if (staffUsername) {
    const staffName = staffAuth?.user?.name?.trim() || staffUsername;
    const role = staffProfile?.role;
    const showAdmin = role ? canAccessAdminPath("/admin", role) : true;
    const isRider = role === "rider";
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex size-9 items-center justify-center rounded-full border border-border/80 bg-surface-2 text-xs font-semibold text-text shadow-sm transition hover:border-accent/50 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              className,
            )}
            aria-label="Account menu"
          >
            <UserAvatar name={staffName} size="md" className="border-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[12rem]">
          <p className="px-3 py-2 text-xs font-medium text-text-muted">{staffName}</p>
          <DropdownMenuSeparator />
          {isRider ? (
            <DropdownMenuItem asChild>
              <Link href="/rider" className="flex items-center gap-2">
                <Bike className="size-4" />
                My dashboard
              </Link>
            </DropdownMenuItem>
          ) : null}
          {showAdmin ? (
            <DropdownMenuItem asChild>
              <Link href="/admin" className="flex items-center gap-2">
                <LayoutDashboard className="size-4" />
                Management
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem asChild>
            <Link href="/admin/profile" className="flex items-center gap-2">
              <UserCircle className="size-4" />
              Staff profile
            </Link>
          </DropdownMenuItem>
          {customer ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/orders" className="flex items-center gap-2">
                  <ClipboardList className="size-4" />
                  Orders
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center gap-2">
                  <UserCircle className="size-4" />
                  Edit profile
                </Link>
              </DropdownMenuItem>
            </>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="flex items-center gap-2 text-danger"
            onSelect={() => {
              void authClient.signOut().then(() => {
                if (customer) {
                  void fetch("/api/customer/logout", { method: "POST" });
                  setCustomer(null);
                }
                void refresh();
                router.refresh();
              });
            }}
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  if (!customer) {
    return (
      <Button
        asChild
        size="sm"
        variant="outline"
        className={cn(
          "h-9 rounded-full border-border/80 bg-surface-2/90 px-3.5 text-xs font-semibold shadow-sm hover:border-accent/50",
          className,
        )}
      >
        <Link href="/orders">Log in</Link>
      </Button>
    );
  }

  const label = customer.name;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex size-9 items-center justify-center rounded-full border border-border/80 bg-surface-2 text-xs font-semibold text-text shadow-sm transition hover:border-accent/50 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            className,
          )}
          aria-label="Account menu"
        >
          <UserAvatar
            name={customer.name}
            imageUrl={customer.avatarUrl}
            size="md"
            className="border-0"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[11rem]">
        <p className="px-3 py-2 text-xs font-medium text-text-muted">{label}</p>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/orders" className="flex items-center gap-2">
            <ClipboardList className="size-4" />
            Orders
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile" className="flex items-center gap-2">
            <UserCircle className="size-4" />
            Edit profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="flex items-center gap-2 text-danger"
          onSelect={() => {
            void fetch("/api/customer/logout", { method: "POST" }).then(() => {
              setCustomer(null);
              void refresh();
              router.refresh();
            });
          }}
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}