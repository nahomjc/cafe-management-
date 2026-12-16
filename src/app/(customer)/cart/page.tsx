"use client";

import Link from "next/link";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { MenuItemThumb } from "@/components/customer/menu-item-thumb";
import { CustomerHeader } from "@/components/customer/customer-header";
import { useCartStore } from "@/features/cart/store";

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeLine = useCartStore((s) => s.removeLine);
  const subtotal = useCartStore((s) => s.subtotalSantim());

  if (lines.length === 0) {
    return (
      <div className="flex min-h-[calc(100dvh-5rem)] flex-col">
        <CustomerHeader title="Cart" backHref="/menu" />
        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <p className="text-text-muted">Your cart is empty</p>
          <Button asChild className="mt-4">
            <Link href="/menu">Browse menu</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col pb-28">
      <CustomerHeader title="Cart" backHref="/menu" />
      <ul className="flex-1 divide-y divide-border/60 px-4">
        {lines.map((line) => (
          <li key={line.key} className="flex gap-3 py-4">
            <MenuItemThumb name={line.name} className="h-14 w-14" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{line.name}</p>
              {line.optionLabel ? (
                <p className="text-xs text-text-muted">{line.optionLabel}</p>
              ) : null}
              <p className="mt-1 text-sm font-semibold text-accent">
                {formatETB(line.unitPriceSantim * line.quantity)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 p-0"
                  onClick={() => updateQty(line.key, line.quantity - 1)}
                >
                  −
                </Button>
                <span className="w-6 text-center text-sm">{line.quantity}</span>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 p-0"
                  onClick={() => updateQty(line.key, line.quantity + 1)}
                >
                  +
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-xs"
                  onClick={() => removeLine(line.key)}
                >
                  Remove
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="fixed bottom-20 left-0 right-0 z-20 mx-auto max-w-[480px] border-t border-border bg-bg-elevated/95 p-4 backdrop-blur">
        <p className="mb-3 flex justify-between text-lg font-semibold">
          <span>Subtotal</span>
          <span className="text-accent">{formatETB(subtotal)}</span>
        </p>
        <Button asChild className="w-full" size="lg">
          <Link href="/checkout">Continue</Link>
        </Button>
      </div>
    </div>
  );
}