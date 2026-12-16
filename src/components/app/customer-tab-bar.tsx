"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UtensilsCrossed,
  ShoppingCart,
  ClipboardList,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/features/cart/store";

const tabs = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/menu", icon: UtensilsCrossed, label: "Menu" },
  { href: "/cart", icon: ShoppingCart, label: "Cart" },
  { href: "/orders", icon: ClipboardList, label: "Orders" },
  { href: "/more", icon: LayoutGrid, label: "More" },
];

const HIDE_ON = ["/checkout", "/track"];

function useCartCount() {
  return useSyncExternalStore(
    (onStoreChange) => useCartStore.subscribe(onStoreChange),
    () => useCartStore.getState().count(),
    () => 0,
  );
}

export function CustomerTabBar() {
  const pathname = usePathname();
  const count = useCartCount();

  if (HIDE_ON.some((p) => pathname.startsWith(p))) {
    return null;
  }

  return (
    <nav
      data-customer-chrome
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-[#0c0c0d]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
    >
      <div className="mx-auto flex max-w-[480px] justify-around px-1 py-1.5">
        {tabs.map((tab) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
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
                {tab.href === "/cart" && count > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-on-accent">
                    {count > 9 ? "9+" : count}
                  </span>
                ) : null}
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}