"use client";

import Link from "next/link";
import {
  Coffee,
  Croissant,
  Utensils,
  CupSoda,
  Cake,
  LayoutGrid,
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

function categoryHref(
  baseHref: string,
  slug?: string,
  linkSearch?: URLSearchParams,
) {
  const q = new URLSearchParams(linkSearch?.toString() ?? "");
  if (slug) q.set("category", slug);
  else q.delete("category");
  const s = q.toString();
  return s ? `${baseHref}?${s}` : baseHref;
}

export function CategoryChips({
  categories,
  activeSlug,
  baseHref = "/menu",
  /** Keeps q, sort, stock when switching category (shareable URLs). */
  linkSearch,
  /** Menu page: vertical list on desktop. Home: card grid on desktop. */
  desktopLayout = "grid",
  appearance = "pills",
}: {
  categories: CategoryChip[];
  activeSlug?: string | null;
  baseHref?: string;
  linkSearch?: URLSearchParams;
  desktopLayout?: "grid" | "sidebar";
  appearance?: "pills" | "circles";
}) {
  const allActive = !activeSlug;

  const linkClass = (active: boolean, layout: "mobile" | "desktop-grid" | "desktop-sidebar") =>
    cn(
      "font-medium transition-colors",
      layout === "mobile" &&
        "flex shrink-0 flex-col items-center gap-1 rounded-[var(--radius-md)] px-3 py-2 text-[11px]",
      layout === "desktop-grid" &&
        "flex items-center gap-3 rounded-[var(--radius-lg)] border px-4 py-3.5 text-sm",
      layout === "desktop-sidebar" &&
        "flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm",
      active
        ? layout === "mobile"
          ? "bg-accent text-on-accent"
          : "border-accent/60 bg-accent-soft text-accent shadow-[0_0_0_1px_rgba(245,158,11,0.25)]"
        : layout === "mobile"
          ? "bg-surface-2 text-text-muted"
          : "border-border/70 bg-surface/60 text-text-muted hover:border-border-strong hover:bg-surface-2 hover:text-text",
    );

  const iconWrapClass = (active: boolean, layout: "mobile" | "desktop") =>
    cn(
      layout === "mobile" ? "h-5 w-5" : "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
      layout === "desktop" &&
        (active ? "bg-accent text-on-accent" : "bg-surface-3 text-accent"),
    );

  if (appearance === "circles") {
    const circleClass = (active: boolean) =>
      cn(
        "flex shrink-0 flex-col items-center gap-2",
        active ? "text-text" : "text-text-muted",
      );
    const wellClass = (active: boolean) =>
      cn(
        "flex size-16 items-center justify-center rounded-full border transition",
        active
          ? "border-[#1c1612] bg-[#1c1612] text-white shadow-[0_8px_20px_rgba(28,22,18,0.22)]"
          : "border-border bg-surface text-accent shadow-[0_6px_16px_rgba(74,54,38,0.06)]",
      );

    return (
      <div className="flex gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link href={categoryHref(baseHref, undefined, linkSearch)} className={circleClass(allActive)}>
          <span className={wellClass(allActive)}>
            <Coffee className="size-6" />
          </span>
          <span className="text-[11px] font-semibold">All</span>
        </Link>
        {categories.map((c) => {
          const Icon = ICON_BY_SLUG[c.slug.toLowerCase()] ?? Utensils;
          const active = activeSlug === c.slug;
          return (
            <Link
              key={c.id}
              href={categoryHref(baseHref, c.slug, linkSearch)}
              className={circleClass(active)}
            >
              <span className={wellClass(active)}>
                <Icon className="size-6" />
              </span>
              <span className="max-w-[4.5rem] truncate text-[11px] font-semibold">
                {c.nameEn}
              </span>
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {/* Mobile: horizontal strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        <Link href={categoryHref(baseHref, undefined, linkSearch)} className={linkClass(allActive, "mobile")}>
          <Coffee className="h-5 w-5" />
          All
        </Link>
        {categories.map((c) => {
          const Icon = ICON_BY_SLUG[c.slug.toLowerCase()] ?? Utensils;
          const active = activeSlug === c.slug;
          return (
            <Link
              key={c.id}
              href={categoryHref(baseHref, c.slug, linkSearch)}
              className={linkClass(active, "mobile")}
            >
              <Icon className="h-5 w-5" />
              {c.nameEn}
            </Link>
          );
        })}
      </div>

      {/* Desktop: grid cards (home) */}
      {desktopLayout === "grid" ? (
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
          <Link href={categoryHref(baseHref, undefined, linkSearch)} className={linkClass(allActive, "desktop-grid")}>
            <span className={iconWrapClass(allActive, "desktop")}>
              <LayoutGrid className="size-5" strokeWidth={2} />
            </span>
            <span>
              <span className="block font-semibold text-text">All menu</span>
              <span className="mt-0.5 block text-xs font-normal text-text-muted">
                Browse everything
              </span>
            </span>
          </Link>
          {categories.map((c) => {
            const Icon = ICON_BY_SLUG[c.slug.toLowerCase()] ?? Utensils;
            const active = activeSlug === c.slug;
            return (
              <Link
                key={c.id}
                href={categoryHref(baseHref, c.slug, linkSearch)}
                className={linkClass(active, "desktop-grid")}
              >
                <span className={iconWrapClass(active, "desktop")}>
                  <Icon className="size-5" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-text">{c.nameEn}</span>
                  <span className="mt-0.5 block text-xs font-normal capitalize text-text-muted">
                    {c.slug.replace(/_/g, " ")}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      ) : null}

      {/* Desktop: sidebar list (menu) */}
      {desktopLayout === "sidebar" ? (
        <nav
          className="hidden flex-col gap-1 lg:flex"
          aria-label="Menu categories"
        >
          <Link
            href={categoryHref(baseHref, undefined, linkSearch)}
            className={linkClass(allActive, "desktop-sidebar")}
          >
            <span className={iconWrapClass(allActive, "desktop")}>
              <LayoutGrid className="size-5" strokeWidth={2} />
            </span>
            <span className="font-semibold">All items</span>
          </Link>
          {categories.map((c) => {
            const Icon = ICON_BY_SLUG[c.slug.toLowerCase()] ?? Utensils;
            const active = activeSlug === c.slug;
            return (
              <Link
                key={c.id}
                href={categoryHref(baseHref, c.slug, linkSearch)}
                className={linkClass(active, "desktop-sidebar")}
              >
                <span className={iconWrapClass(active, "desktop")}>
                  <Icon className="size-5" strokeWidth={2} />
                </span>
                <span className="truncate">{c.nameEn}</span>
              </Link>
            );
          })}
        </nav>
      ) : null}
    </>
  );
}