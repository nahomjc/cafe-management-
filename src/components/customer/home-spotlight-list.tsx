"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Coffee, Loader2, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatETB } from "@/lib/money";
import { useCartStore } from "@/features/cart/store";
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
    "from-amber-200 via-orange-100 to-stone-200",
    "from-orange-200 via-amber-50 to-stone-100",
    "from-yellow-100 via-orange-50 to-stone-200",
  ];
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-gradient-to-br",
        gradients[hue],
      )}
    >
      <Coffee className="h-10 w-10 text-accent/70" strokeWidth={1.5} />
    </div>
  );
}

function SpotlightCard({ item }: { item: SpotlightMenuItem }) {
  const addLine = useCartStore((s) => s.addLine);

  function quickAdd() {
    addLine({
      menuItemId: item.id,
      name: item.nameEn,
      unitPriceSantim: item.priceSantim,
      optionIds: [],
      optionLabel: "",
      quantity: 1,
      imageUrl: item.imageUrl,
    });
    toast.success("Added to cart");
  }

  return (
    <li>
      <article
        className={cn(
          "group flex flex-col overflow-hidden rounded-[1.65rem] bg-surface",
          "shadow-[0_10px_28px_rgba(74,54,38,0.08)]",
          "transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(74,54,38,0.12)]",
        )}
      >
        <Link
          href={`/menu/${item.id}?from=home`}
          className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-surface-3 sm:aspect-square"
        >
          <SpotlightCardImage name={item.nameEn} imageUrl={item.imageUrl} />
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#1c1612] shadow-sm backdrop-blur-sm">
            <Star className="size-3 fill-accent text-accent" />
            {item.badgeLabel}
          </span>
        </Link>
        <div className="flex items-end justify-between gap-2 p-3">
          <div className="min-w-0">
            <Link
              href={`/menu/${item.id}?from=home`}
              className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight"
            >
              {item.nameEn}
            </Link>
            <p className="mt-1 text-base font-bold tabular-nums text-accent">
              {formatETB(item.priceSantim)}
            </p>
          </div>
          <button
            type="button"
            onClick={quickAdd}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1c1612] text-white shadow-[0_6px_16px_rgba(28,22,18,0.25)] transition active:scale-90"
            aria-label={`Add ${item.nameEn}`}
          >
            <Plus className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </article>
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
            {filtersActive ? "Search results" : "Recommended for you"}
          </h2>
          <p className="text-xs text-text-muted">
            {filtersActive
              ? searchQuery.trim()
                ? `Matches for “${searchQuery.trim()}”`
                : `${items.length} filtered items`
              : `${items.length} drinks & plates`}
          </p>
        </div>
        <Link
          href={
            filtersActive && searchQuery.trim()
              ? `/menu?q=${encodeURIComponent(searchQuery.trim())}`
              : "/menu"
          }
          className="shrink-0 text-xs font-semibold text-accent"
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