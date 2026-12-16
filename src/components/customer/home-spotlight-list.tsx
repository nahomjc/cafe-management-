"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Coffee, Loader2, UtensilsCrossed, Wine } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import type { SpotlightMenuItem } from "@/lib/menu/home-spotlight";

const BATCH_SIZE = 10;

function SpotlightCardImage({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl: string | null;
}) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="media-cover absolute inset-0 block object-center transition duration-300 group-hover:scale-105"
      />
    );
  }
  const hue = name.length % 3;
  const gradients = [
    "from-amber-900/90 via-amber-950 to-[#0c0a09]",
    "from-orange-900/70 via-stone-900 to-[#0c0a09]",
    "from-yellow-900/60 via-neutral-900 to-[#0c0a09]",
  ];
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-gradient-to-br",
        gradients[hue],
      )}
    >
      <Coffee className="h-10 w-10 text-accent/80" strokeWidth={1.5} />
    </div>
  );
}

function SpotlightCard({ item }: { item: SpotlightMenuItem }) {
  return (
    <li>
      <Link
        href={`/menu/${item.id}?from=home`}
        className={cn(
          "group flex flex-col overflow-hidden rounded-[var(--radius-lg)]",
          "border border-border/80 bg-gradient-to-b from-surface to-surface-2/80",
          "shadow-[0_10px_28px_rgba(0,0,0,0.35)]",
          "transition duration-200 hover:border-accent/35 hover:shadow-[0_14px_36px_rgba(245,158,11,0.18)]",
        )}
      >
        <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-surface-3 sm:aspect-square">
          <SpotlightCardImage name={item.nameEn} imageUrl={item.imageUrl} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
          <Badge
            tone={item.badgeTone}
            className="absolute left-2 top-2 shadow-md backdrop-blur-sm"
          >
            {item.badgeLabel}
          </Badge>
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-bg/75 px-2 py-0.5 text-[10px] font-medium capitalize text-text-muted backdrop-blur-sm">
            {item.kind === "drink" ? (
              <Wine className="h-3 w-3 text-accent" strokeWidth={2} />
            ) : (
              <UtensilsCrossed className="h-3 w-3 text-accent" strokeWidth={2} />
            )}
            {item.kind}
          </span>
        </div>
        <div className="flex flex-col gap-1 p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight group-hover:text-accent">
            {item.nameEn}
          </p>
          <p className="text-base font-bold tabular-nums text-accent">
            {formatETB(item.priceSantim)}
          </p>
        </div>
      </Link>
    </li>
  );
}

export function HomeSpotlightList({
  items,
  searchQuery = "",
  filtersActive = false,
}: {
  items: SpotlightMenuItem[];
  searchQuery?: string;
  filtersActive?: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.min(BATCH_SIZE, items.length),
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(() => {
    setVisibleCount((n) => {
      if (n >= items.length) return n;
      return Math.min(n + BATCH_SIZE, items.length);
    });
  }, [items.length]);

  useEffect(() => {
    setVisibleCount(Math.min(BATCH_SIZE, items.length));
  }, [items]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleCount >= items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { root: null, rootMargin: "240px 0px", threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length, visibleCount, loadMore]);

  if (items.length === 0) return null;

  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <section className="mt-8 w-full">
      <div className="mb-4 flex items-end justify-between gap-2">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
            {filtersActive ? "Search results" : "Drinks & food"}
          </h2>
          <p className="text-xs text-text-muted">
            {filtersActive
              ? searchQuery.trim()
                ? `Matches for “${searchQuery.trim()}”`
                : `${items.length} filtered items`
              : `Scroll for more — ${items.length} items on the menu`}
          </p>
        </div>
        <Link
          href={
            filtersActive && searchQuery.trim()
              ? `/menu?q=${encodeURIComponent(searchQuery.trim())}`
              : "/menu"
          }
          className="shrink-0 rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-accent transition hover:border-accent/50"
        >
          See all
        </Link>
      </div>
      <ul className="grid min-w-0 grid-cols-2 items-start gap-2 min-[380px]:gap-3 md:grid-cols-3 xl:grid-cols-4">
        {visible.map((item) => (
          <SpotlightCard key={item.id} item={item} />
        ))}
      </ul>
      {hasMore ? (
        <div
          ref={sentinelRef}
          className="flex justify-center py-8"
          aria-hidden
        >
          <Loader2 className="h-6 w-6 animate-spin text-text-subtle" />
        </div>
      ) : (
        <p className="pb-2 pt-6 text-center text-xs text-text-subtle">
          <Link href="/menu" className="font-medium text-accent hover:underline">
            Open full menu
          </Link>
          {" · "}
          filter by category and add to cart
        </p>
      )}
    </section>
  );
}