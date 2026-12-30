"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "@/components/profile/user-avatar";
import { useCustomerSession } from "@/features/customer/use-customer-session";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function HomeGreeting() {
  const { customer } = useCustomerSession();
  const hour = new Date().getHours();
  const hello = greetingForHour(hour);
  const name = customer?.name?.split(" ")[0] ?? "friend";

  return (
    <div className="flex items-center gap-3">
      <UserAvatar
        name={customer?.name ?? "Guest"}
        imageUrl={customer?.avatarUrl}
        size="md"
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-text-muted">{hello}</p>
        <p className="truncate font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
          {customer ? name : "Welcome in"}
        </p>
      </div>
      <Link
        href="/orders"
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text shadow-[0_4px_16px_rgba(74,54,38,0.08)]"
        aria-label="Your orders"
      >
        <Bell className="size-5" strokeWidth={1.75} />
      </Link>
    </div>
  );
}