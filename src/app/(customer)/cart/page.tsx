"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MenuItemThumb } from "@/components/customer/menu-item-thumb";
import { CustomerHeader } from "@/components/customer/customer-header";
import { CustomerActionPanel } from "@/components/customer/customer-action-panel";
import { CustomerPageColumns } from "@/components/customer/customer-page-columns";
import { useCartStore } from "@/features/cart/store";
import {
  CUSTOMER_PAGE_ACTION_BOTTOM_PAD,
  CUSTOMER_PAGE_MIN_H,
} from "@/lib/customer-page-shell";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeLine = useCartStore((s) => s.removeLine);
  const subtotal = useCartStore((s) => s.subtotalSantim());
  const [menuImages, setMenuImages] = useState<Record<string, string | null>>({});

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((j) => {
        const items = (j.data?.items ?? []) as {
          id: string;
          imageUrl?: string | null;
        }[];
        const map: Record<string, string | null> = {};
        for (const item of items) {
          map[item.id] = item.imageUrl ?? null;
        }
        setMenuImages(map);
      })
      .catch(() => {
        /* optional */
      });
  }, []);

  const lineImage = useMemo(
    () => (menuItemId: string, stored?: string | null) =>
      stored ?? menuImages[menuItemId] ?? null,
    [menuImages],
  );

  const summaryPanel = (
    <>
      <p className="mb-1 hidden text-sm font-semibold lg:block">Order summary</p>
      <p className="mb-3 text-xs text-text-muted lg:mb-4">
        {lines.length} item{lines.length === 1 ? "" : "s"} · delivery fee added at checkout
      </p>
      <p className="mb-4 flex justify-between gap-2 text-lg font-semibold lg:text-xl">
        <span>Subtotal</span>
        <span className="shrink-0 text-accent">{formatETB(subtotal)}</span>
      </p>
      <Button asChild className="w-full" size="lg">
        <Link href="/checkout">Continue to checkout</Link>
      </Button>
      <Button asChild className="mt-2 w-full hidden lg:flex" variant="ghost" size="sm">
        <Link href="/menu">Add more items</Link>
      </Button>
    </>
  );

  if (lines.length === 0) {
    return (
      <div className={cn("flex flex-col", CUSTOMER_PAGE_MIN_H)}>
        <CustomerHeader title="Cart" backHref="/menu" />
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center lg:py-24">
          <Card className="max-w-md px-8 py-10">
            <p className="text-lg font-semibold">Your cart is empty</p>
            <p className="mt-2 text-sm text-text-muted">
              Browse the menu and add drinks or food to get started.
            </p>
            <Button asChild className="mt-6 w-full" size="lg">
              <Link href="/menu">Browse menu</Link>
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", CUSTOMER_PAGE_MIN_H, CUSTOMER_PAGE_ACTION_BOTTOM_PAD)}>
      <CustomerHeader title="Cart" backHref="/menu" />

      <CustomerPageColumns
        className="px-4 lg:px-0 lg:pt-2"
        main={
          <ul className="flex flex-col gap-3 lg:gap-4">
            {lines.map((line) => (
              <li key={line.key}>
                <Card className="flex min-w-0 gap-3 p-3 lg:gap-4 lg:p-4">
                  <MenuItemThumb
                    name={line.name}
                    imageUrl={lineImage(line.menuItemId, line.imageUrl)}
                    className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-[var(--radius-md)] lg:h-24 lg:w-24"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium lg:text-lg">{line.name}</p>
                    {line.optionLabel ? (
                      <p className="text-xs text-text-muted lg:text-sm">
                        {line.optionLabel}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold text-accent lg:text-base">
                      {formatETB(line.unitPriceSantim * line.quantity)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-9 w-9 p-0"
                        onClick={() => updateQty(line.key, line.quantity - 1)}
                      >
                        −
                      </Button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">
                        {line.quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-9 w-9 p-0"
                        onClick={() => updateQty(line.key, line.quantity + 1)}
                      >
                        +
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="ml-auto text-xs lg:text-sm"
                        onClick={() => removeLine(line.key)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        }
        aside={
          <CustomerActionPanel desktopClassName="lg:top-24">
            {summaryPanel}
          </CustomerActionPanel>
        }
      />
    </div>
  );
}