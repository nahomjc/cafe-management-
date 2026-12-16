"use client";

import Link from "next/link";
import {
  Coffee,
  Croissant,
  Utensils,
  CupSoda,
  Cake,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_BY_SLUG: Record<string, LucideIcon> = {
  coffee: Coffee,
  breakfast: Croissant,
  lunch: Utensils,
  drinks: CupSoda,
  desserts: Cake,
};

export type CategoryChip = {
  id: string;
  nameEn: string;
  slug: string;
};

export function CategoryChips({
  categories,
  activeSlug,
  baseHref = "/menu",
}: {
  categories: CategoryChip[];
  activeSlug?: string | null;
  baseHref?: string;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link
        href={baseHref}
        className={cn(
          "flex shrink-0 flex-col items-center gap-1 rounded-[var(--radius-md)] px-3 py-2 text-[11px] font-medium",
          !activeSlug ? "bg-accent text-on-accent" : "bg-surface-2 text-text-muted",
        )}
      >
        <Coffee className="h-5 w-5" />
        All
      </Link>
      {categories.map((c) => {
        const Icon = ICON_BY_SLUG[c.slug.toLowerCase()] ?? Utensils;
        const active = activeSlug === c.slug;
        return (
          <Link
            key={c.id}
            href={`${baseHref}?category=${encodeURIComponent(c.slug)}`}
            className={cn(
              "flex shrink-0 flex-col items-center gap-1 rounded-[var(--radius-md)] px-3 py-2 text-[11px] font-medium",
              active ? "bg-accent text-on-accent" : "bg-surface-2 text-text-muted",
            )}
          >
            <Icon className="h-5 w-5" />
            {c.nameEn}
          </Link>
        );
      })}
    </div>
  );
}