"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { CustomerHeader } from "@/components/customer/customer-header";
import { CustomerActionPanel } from "@/components/customer/customer-action-panel";
import { CustomerPageColumns } from "@/components/customer/customer-page-columns";
import { MenuItemThumb } from "@/components/customer/menu-item-thumb";
import { useCartStore } from "@/features/cart/store";
import {
  CUSTOMER_PAGE_ACTION_BOTTOM_PAD,
  CUSTOMER_PAGE_MIN_H,
} from "@/lib/customer-page-shell";
import { cn } from "@/lib/utils";

export type MenuItemDetailOption = {
  id: string;
  groupNameEn: string;
  nameEn: string;
  priceDeltaSantim: number;
  isRequired: boolean;
};

export type MenuItemDetailProps = {
  item: {
    id: string;
    nameEn: string;
    descriptionEn: string | null;
    priceSantim: number;
    isAvailable: boolean;
    imageUrl: string | null;
    options: MenuItemDetailOption[];
  };
  categoryName?: string | null;
  backHref?: string;
};

export function MenuItemDetail({
  item,
  categoryName,
  backHref = "/",
}: MenuItemDetailProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const addLine = useCartStore((s) => s.addLine);
  const cartCount = useCartStore((s) => s.count());

  const groups = useMemo(
    () => [...new Set(item.options.map((o) => o.groupNameEn))],
    [item.options],
  );

  const selectedOptions = item.options.filter((o) => selected.includes(o.id));
  const optionsExtra = selectedOptions.reduce((s, o) => s + o.priceDeltaSantim, 0);
  const unitPrice = item.priceSantim + optionsExtra;
  const lineTotal = unitPrice * quantity;

  const missingRequired = groups.some((g) => {
    const inGroup = item.options.filter((o) => o.groupNameEn === g);
    const required = inGroup.some((o) => o.isRequired);
    if (!required) return false;
    return !inGroup.some((o) => selected.includes(o.id));
  });

  function toggleOption(id: string, group: string) {
    setSelected((prev) => {
      const inGroup = item.options.filter((o) => o.groupNameEn === group);
      const withoutGroup = prev.filter((pid) => !inGroup.some((o) => o.id === pid));
      if (prev.includes(id)) return withoutGroup;
      return [...withoutGroup, id];
    });
  }

  function addToCart(goToCart = false) {
    if (!item.isAvailable) return false;
    if (item.options.length > 0 && missingRequired) {
      toast.error("Choose required options first");
      return false;
    }
    const label = selectedOptions.map((o) => o.nameEn).join(", ");
    addLine({
      menuItemId: item.id,
      name: item.nameEn,
      unitPriceSantim: unitPrice,
      optionIds: selectedOptions.map((o) => o.id),
      optionLabel: label,
      quantity,
      imageUrl: item.imageUrl,
    });
    toast.success(
      quantity === 1 ? "Added to cart" : `Added ${quantity} to cart`,
    );
    if (goToCart) {
      router.push("/cart");
    } else {
      setQuantity(1);
    }
    return true;
  }

  const quantityStepper = (compact?: boolean) => (
    <div
      className={cn(
        "flex items-center gap-2",
        compact ? "shrink-0 rounded-full border border-border/80 bg-surface-2/90 p-1" : "gap-3",
      )}
    >
      <Button
        type="button"
        size="icon"
        variant={compact ? "ghost" : "secondary"}
        className={cn(
          "rounded-full",
          compact ? "size-9" : "h-11 w-11",
        )}
        disabled={quantity <= 1}
        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span
        className={cn(
          "text-center font-semibold tabular-nums",
          compact ? "min-w-8 text-base" : "min-w-[2.5rem] text-lg",
        )}
      >
        {quantity}
      </span>
      <Button
        type="button"
        size="icon"
        variant={compact ? "ghost" : "secondary"}
        className={cn(
          "rounded-full",
          compact ? "size-9" : "h-11 w-11",
        )}
        disabled={quantity >= 99}
        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );

  const actionPanel = (
  <>
    {/* Mobile: qty + single primary CTA — nothing scrolls under the dock */}
    <div className="flex flex-col gap-3 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-subtle">
            Total
          </p>
          <p className="text-xl font-bold tabular-nums text-text">
            {formatETB(lineTotal)}
          </p>
          <p className="truncate text-xs text-text-muted">
            {quantity} × {formatETB(unitPrice)}
          </p>
        </div>
        {quantityStepper(true)}
      </div>
      <Button
        type="button"
        size="lg"
        className="h-12 w-full rounded-[var(--radius-lg)] text-base font-semibold shadow-[0_8px_28px_rgba(245,158,11,0.35)]"
        disabled={!item.isAvailable}
        onClick={() => addToCart(false)}
      >
        Add to cart
      </Button>
      <button
        type="button"
        className="text-center text-sm font-medium text-accent transition hover:text-accent-hover disabled:opacity-50"
        disabled={!item.isAvailable}
        onClick={() => addToCart(true)}
      >
        Add and open cart
      </button>
    </div>

    {/* Desktop */}
    <div className="hidden lg:block">
      <p className="mb-3 flex justify-between gap-2 text-sm text-text-muted">
        <span>Line total</span>
        <span className="shrink-0 text-lg font-semibold text-text">
          {formatETB(lineTotal)}
        </span>
      </p>
      <p className="mb-4 text-xs text-text-subtle">
        {quantity} × {formatETB(unitPrice)}
        {selectedOptions.length > 0
          ? ` · ${selectedOptions.map((o) => o.nameEn).join(", ")}`
          : ""}
      </p>
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          className="w-full"
          size="lg"
          disabled={!item.isAvailable}
          onClick={() => addToCart(false)}
        >
          Add to cart
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          size="lg"
          disabled={!item.isAvailable}
          onClick={() => addToCart(true)}
        >
          Add & go to cart
        </Button>
      </div>
    </div>
  </>
  );

  return (
    <div className={cn("flex flex-col", CUSTOMER_PAGE_MIN_H, CUSTOMER_PAGE_ACTION_BOTTOM_PAD)}>
      <CustomerHeader
        title={item.nameEn}
        backHref={backHref}
        right={
          cartCount > 0 ? (
            <Link href="/cart" className="text-xs font-medium text-accent lg:text-sm">
              {cartCount} in cart
            </Link>
          ) : null
        }
      />

      <CustomerPageColumns
        className="px-4 pt-2 lg:px-0 lg:pt-4"
        main={
          <div className="lg:grid lg:grid-cols-2 lg:gap-10">
            <div className="lg:sticky lg:top-20 lg:self-start">
              <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-2 lg:rounded-[var(--radius-lg)]">
                <MenuItemThumb
                  name={item.nameEn}
                  imageUrl={item.imageUrl}
                  className="aspect-[4/3] h-auto w-full rounded-none lg:aspect-square"
                />
              </div>
            </div>

            <div className="mt-4 lg:mt-0">
              {categoryName ? (
                <p className="text-xs font-medium uppercase tracking-wider text-text-subtle">
                  {categoryName}
                </p>
              ) : null}

              <h1 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight lg:text-3xl">
                {item.nameEn}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-muted lg:text-base">
                {item.descriptionEn?.trim() || "Prepared fresh at Barachiel Coffee."}
              </p>
              <p className="mt-3 text-xl font-bold text-accent lg:text-2xl">
                {formatETB(unitPrice)}
              </p>
              {!item.isAvailable ? (
                <p className="mt-2 text-sm text-danger">Currently unavailable</p>
              ) : null}

              {groups.length > 0 ? (
                <div className="mt-6 flex flex-col gap-4">
                  {groups.map((g) => (
                    <div key={g}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
                        {g}
                        {item.options.some(
                          (o) => o.groupNameEn === g && o.isRequired,
                        ) ? (
                          <span className="text-danger"> · required</span>
                        ) : null}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.options
                          .filter((o) => o.groupNameEn === g)
                          .map((o) => (
                            <Button
                              key={o.id}
                              size="sm"
                              type="button"
                              variant={selected.includes(o.id) ? "primary" : "outline"}
                              onClick={() => toggleOption(o.id, g)}
                            >
                              {o.nameEn}
                              {o.priceDeltaSantim
                                ? ` +${formatETB(o.priceDeltaSantim)}`
                                : ""}
                            </Button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-8 hidden lg:block">
                <p className="text-sm font-medium">Quantity</p>
                <div className="mt-2">{quantityStepper()}</div>
              </div>

            </div>
          </div>
        }
        aside={
          <CustomerActionPanel desktopClassName="lg:top-24">
            <p className="mb-3 hidden text-sm font-semibold lg:block">Add to order</p>
            {actionPanel}
          </CustomerActionPanel>
        }
      />
    </div>
  );
}