"use client";

import Link from "next/link";
import { Coffee, Plus, Sparkles } from "lucide-react";
import { formatETB } from "@/lib/money";
import { cn } from "@/lib/utils";

export type PortalMenuItem = {
  id: string;
  nameEn: string;
  descriptionEn: string | null;
  priceSantim: number;
  isAvailable: boolean;
  imageUrl?: string | null;
};

function CardImage({ name, imageUrl }: { name: string; imageUrl?: string | null }) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="media-cover absolute inset-0 block object-center transition duration-500 group-active:scale-[1.03]"
      />
    );
  }
  const hue = name.length % 3;
  const gradients = [
    "from-amber-600/40 via-amber-950/90 to-[#0a0a0b]",
    "from-orange-600/35 via-stone-950 to-[#0a0a0b]",
    "from-yellow-600/30 via-neutral-950 to-[#0a0a0b]",
  ];
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-gradient-to-br",
        gradients[hue],
      )}
    >
      <Coffee className="h-9 w-9 text-accent/75" strokeWidth={1.5} />
    </div>
  );
}

export function PortalMenuCard({
  item,
  onQuickAdd,
  className,
}: {
  item: PortalMenuItem;
  onQuickAdd: () => void;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "portal-menu-card group relative flex flex-col overflow-hidden rounded-[var(--radius-xl)]",
        "border border-white/[0.07] bg-surface/90",
        "shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
        "transition duration-300 hover:border-accent/25 hover:shadow-[0_16px_48px_rgba(245,158,11,0.12)]",
        !item.isAvailable && "opacity-55 saturate-50",
        className,
      )}
    >
      <Link
        href={`/menu/${item.id}?from=portal`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-surface-3"
      >
        <CardImage name={item.nameEn} imageUrl={item.imageUrl} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/25 to-transparent" />
        {item.isAvailable ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-bg/70 px-2 py-0.5 text-[10px] font-semibold text-accent backdrop-blur-md">
            <Sparkles className="h-3 w-3" aria-hidden />
            Fresh
          </span>
        ) : (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-danger/90 px-2 py-0.5 text-[10px] font-bold text-white">
            Sold out
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 pt-2.5">
        <Link href={`/menu/${item.id}?from=portal`} className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-[family-name:var(--font-heading)] text-[15px] font-semibold leading-snug tracking-tight">
            {item.nameEn}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-text-muted">
            {item.descriptionEn ?? "House favorite"}
          </p>
        </Link>
        <div className="flex items-center justify-between gap-2">
          <p className="text-base font-bold tabular-nums text-accent">
            {formatETB(item.priceSantim)}
          </p>
          <button
            type="button"
            disabled={!item.isAvailable}
            onClick={(e) => {
              e.preventDefault();
              onQuickAdd();
            }}
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              "bg-accent text-on-accent shadow-[0_6px_20px_rgba(245,158,11,0.45)]",
              "transition active:scale-90 disabled:opacity-40",
            )}
            aria-label={`Add ${item.nameEn}`}
          >
            <Plus className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </article>
  );
}