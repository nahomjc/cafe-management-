"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  UtensilsCrossed,
  Package,
  Receipt,
  BarChart3,
  CreditCard,
  CalendarCheck,
  Truck,
  Bike,
  Users,
  Bell,
  UserCog,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StaffRole } from "@/lib/auth/permissions";
import { navItemsForRole } from "@/lib/auth/permissions";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  orders: ShoppingBag,
  pos: Store,
  menu: UtensilsCrossed,
  inventory: Package,
  expenses: Receipt,
  reports: BarChart3,
  transfers: CreditCard,
  closings: CalendarCheck,
  deliveries: Truck,
  riders: Bike,
  customers: Users,
  notifications: Bell,
  staff: UserCog,
  settings: Settings,
};

export function AdminNav({ role }: { role: StaffRole }) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const items = navItemsForRole(role);

  return (
    <nav className="flex flex-1 flex-col gap-0.5 p-3">
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(item.href));
        const Icon = ICONS[item.labelKey] ?? LayoutDashboard;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-on-accent shadow-[0_4px_14px_rgba(245,158,11,0.35)]"
                : "text-text-muted hover:bg-surface-2 hover:text-text",
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {t(item.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}