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

const HIDE_ON = ["/checkout", "/track", "/m"];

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
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="pointer-events-auto mx-auto flex w-full min-w-0 max-w-[480px] items-center justify-around rounded-[1.75rem] border border-border/70 bg-surface/95 px-1.5 py-1.5 shadow-[0_12px_40px_rgba(74,54,38,0.16)] backdrop-blur-xl">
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
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[9px] font-medium transition-colors min-[380px]:text-[10px]",
                active ? "text-text" : "text-text-subtle hover:text-text-muted",
              )}
            >
              <span
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full",
                  active && "bg-[#1c1612] text-white",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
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