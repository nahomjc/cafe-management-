"use client";

import { Bike, ShoppingBag, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatETB } from "@/lib/money";

type OrderType = "dine_in" | "takeaway" | "delivery";

export function FulfillmentOption({
  type,
  selected,
  deliveryFeeSantim,
  onSelect,
}: {
  type: OrderType;
  selected: boolean;
  deliveryFeeSantim?: number | null;
  onSelect: () => void;
}) {
  const meta: Record<
    OrderType,
    { title: string; subtitle: string; Icon: typeof Bike }
  > = {
    dine_in: {
      title: "Dine in",
      subtitle: "We'll bring it to your table",
      Icon: Utensils,
    },
    takeaway: {
      title: "Takeaway",
      subtitle: "Pick up at the counter",
      Icon: ShoppingBag,
    },
    delivery: {
      title: "Bicycle delivery",
      subtitle:
        deliveryFeeSantim != null
          ? `Delivery fee: ${formatETB(deliveryFeeSantim)}`
          : "Fee based on your location",
      Icon: Bike,
    },
  };
  const { title, subtitle, Icon } = meta[type];
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex h-full w-full items-center gap-4 rounded-[var(--radius-lg)] border p-4 text-left transition-colors",
        selected
          ? "border-accent bg-accent-soft shadow-[0_0_0_1px_rgba(245,158,11,0.35)]"
          : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full",
          selected ? "bg-accent text-on-accent" : "bg-surface-2 text-accent",
        )}
      >
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm text-text-muted">{subtitle}</span>
      </span>
    </button>
  );
}

export function CourierOption({
  title,
  subtitle,
  selected,
  onSelect,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex h-full w-full flex-col items-start gap-1 rounded-[var(--radius-lg)] border p-4 text-left",
        selected
          ? "border-accent bg-accent-soft"
          : "border-border bg-surface",
      )}
    >
      <span className="font-semibold">{title}</span>
      <span className="text-sm text-text-muted">{subtitle}</span>
    </button>
  );
}