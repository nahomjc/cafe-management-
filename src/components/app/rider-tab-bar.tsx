"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, CircleDollarSign, Package, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/rider", icon: Package, label: "Offers" },
  { href: "/rider/active", icon: Bike, label: "Active" },
  { href: "/rider/earnings", icon: CircleDollarSign, label: "Earnings" },
  { href: "/rider/profile", icon: User, label: "Profile" },
];

export function RiderTabBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-[#0c0c0d]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
      <div className="mx-auto flex max-w-[480px] justify-around px-1 py-1.5">
        {tabs.map((tab) => {
          const active =
            tab.href === "/rider"
              ? pathname === "/rider"
              : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex min-w-[56px] flex-1 flex-col items-center gap-0.5 rounded-[var(--radius-md)] px-1 py-1.5 text-[10px] font-medium transition-colors",
                active
                  ? "text-accent"
                  : "text-text-subtle hover:text-text-muted",
              )}
            >
              <span
                className={cn(
                  "relative flex h-8 w-10 items-center justify-center rounded-full",
                  active && "bg-accent-soft",
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} />
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}