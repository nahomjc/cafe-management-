"use client";

import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MenuSort } from "@/lib/menu/search-filter";
import { cn } from "@/lib/utils";

const SORT_OPTIONS: { value: MenuSort; label: string }[] = [
  { value: "relevance", label: "Best match" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export function MenuSearchToolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
  availableOnly,
  onAvailableOnlyChange,
  resultCount,
  totalCount,
  className,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  sort: MenuSort;
  onSortChange: (s: MenuSort) => void;
  availableOnly: boolean;
  onAvailableOnlyChange: (v: boolean) => void;
  resultCount: number;
  totalCount: number;
  className?: string;
}) {
  const [draft, setDraft] = useState(query);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(query);
  }, [query]);

  function commitQuery(value: string) {
    setDraft(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onQueryChange(value);
    }, 280);
  }

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  const filtersActive =
    Boolean(query.trim()) || availableOnly || sort !== "relevance";

  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-border/70 bg-surface/60 p-3 backdrop-blur-sm lg:p-4",
        className,
      )}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-subtle"
          aria-hidden
        />
        <input
          type="search"
          value={draft}
          onChange={(e) => commitQuery(e.target.value)}
          placeholder="Search drinks, food, categories…"
          enterKeyHint="search"
          autoComplete="off"
          className={cn(
            "h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-bg/80 py-2 pl-10 pr-10 text-sm text-text",
            "placeholder:text-text-subtle focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent-ring",
          )}
        />
        {draft ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text"
            onClick={() => {
              commitQuery("");
              onQueryChange("");
            }}
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-text-subtle sm:block" />
          <Select value={sort} onValueChange={(v) => onSortChange(v as MenuSort)}>
            <SelectTrigger className="h-9 min-w-[9.5rem] flex-1 border-border bg-bg/70 text-xs sm:max-w-[11rem]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <button
          type="button"
          onClick={() => onAvailableOnlyChange(!availableOnly)}
          className={cn(
            "h-9 shrink-0 rounded-full border px-3 text-xs font-medium transition",
            availableOnly
              ? "border-accent/50 bg-accent-soft text-accent"
              : "border-border bg-bg/70 text-text-muted hover:border-border-strong hover:text-text",
          )}
        >
          In stock only
        </button>
      </div>

      <p className="mt-2.5 text-[11px] text-text-subtle">
        {filtersActive ? (
          <>
            Showing{" "}
            <span className="font-semibold text-text-muted">{resultCount}</span> of{" "}
            {totalCount} items
          </>
        ) : (
          <>
            <span className="font-semibold text-text-muted">{totalCount}</span> items
            on the menu
          </>
        )}
      </p>
    </div>
  );
}