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
        "portal-menu-card group relative flex flex-col overflow-hidden rounded-[1.75rem]",
        "bg-surface",
        "shadow-[0_12px_32px_rgba(74,54,38,0.1)]",
        "transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(74,54,38,0.14)]",
        !item.isAvailable && "opacity-55 saturate-50",
        className,
      )}
    >
      <Link
        href={`/menu/${item.id}?from=portal`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-surface-3"
      >
        <CardImage name={item.nameEn} imageUrl={item.imageUrl} />
        {item.isAvailable ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#1c1612] shadow-sm backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-accent" aria-hidden />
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
              "bg-[#1c1612] text-white shadow-[0_6px_16px_rgba(28,22,18,0.25)]",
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