"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  ClipboardList,
  Home,
  LayoutGrid,
  ShoppingCart,
  UtensilsCrossed,
} from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { CustomerAccountMenu } from "@/components/customer/customer-account-menu";
import { isCustomerChromeHidden } from "@/lib/customer-chrome";
import { CUSTOMER_DESKTOP_CONTENT } from "@/lib/customer-layout";
import { useCartStore } from "@/features/cart/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/menu", icon: UtensilsCrossed, label: "Menu" },
  { href: "/cart", icon: ShoppingCart, label: "Cart" },
  { href: "/orders", icon: ClipboardList, label: "Orders" },
  { href: "/more", icon: LayoutGrid, label: "More" },
] as const;

function useCartCount() {
  return useSyncExternalStore(
    (onStoreChange) => useCartStore.subscribe(onStoreChange),
    () => useCartStore.getState().count(),
    () => 0,
  );
}

export function CustomerDesktopHeader() {
  const pathname = usePathname();
  const cartCount = useCartCount();
  const minimal = isCustomerChromeHidden(pathname ?? "");

  return (
    <header className="sticky top-0 z-50 hidden border-b border-border/60 bg-bg/90 backdrop-blur-xl lg:block">
      <div
        className={cn(
          "mx-auto flex h-16 w-full items-center gap-6 px-6 xl:px-8",
          CUSTOMER_DESKTOP_CONTENT,
        )}
      >
        <BrandLockup className="shrink-0" wordmarkVisibility="always" />

        {!minimal ? (
          <nav
            className="flex min-w-0 flex-1 items-center justify-center gap-1"
            aria-label="Main"
          >
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-text-muted hover:bg-surface-2 hover:text-text",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                  {item.label}
                  {item.href === "/cart" && cartCount > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-on-accent">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        ) : (
          <div className="flex-1" />
        )}

        <CustomerAccountMenu className="shrink-0" />
      </div>
      <div
        className="h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"
        aria-hidden
      />
    </header>
  );
}