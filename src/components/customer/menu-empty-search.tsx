"use client";

import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MenuEmptySearch({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-border/70 bg-surface/50 px-6 py-14 text-center lg:py-16">
      <SearchX className="h-10 w-10 text-text-subtle" strokeWidth={1.5} />
      <p className="mt-4 font-semibold">No items match your filters</p>
      <p className="mt-2 max-w-sm text-sm text-text-muted">
        Try another search term, pick a different category, or show items that
        are temporarily sold out.
      </p>
      <Button type="button" variant="outline" className="mt-6" onClick={onClear}>
        Clear search &amp; filters
      </Button>
    </div>
  );
}