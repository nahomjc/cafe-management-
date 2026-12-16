"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminViewToggle({
  basePath,
  ariaLabel = "Layout",
}: {
  basePath: string;
  ariaLabel?: string;
}) {
  const params = useSearchParams();
  const view = params.get("view") === "compact" ? "compact" : "cards";

  function hrefFor(next: "cards" | "compact") {
    const q = new URLSearchParams(params.toString());
    q.set("view", next);
    const s = q.toString();
    return s ? `${basePath}?${s}` : `${basePath}?view=${next}`;
  }

  return (
    <div
      className="inline-flex rounded-[var(--radius-md)] border border-border bg-bg p-0.5"
      role="group"
      aria-label={ariaLabel}
    >
      <Link
        href={hrefFor("cards")}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-2.5 py-1.5 text-xs font-medium transition",
          view === "cards"
            ? "bg-accent-soft text-accent"
            : "text-text-muted hover:text-text",
        )}
      >
        <LayoutGrid className="size-3.5" aria-hidden />
        Cards
      </Link>
      <Link
        href={hrefFor("compact")}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-2.5 py-1.5 text-xs font-medium transition",
          view === "compact"
            ? "bg-accent-soft text-accent"
            : "text-text-muted hover:text-text",
        )}
      >
        <List className="size-3.5" aria-hidden />
        List
      </Link>
    </div>
  );
}

export function useAdminViewMode() {
  const params = useSearchParams();
  return params.get("view") === "compact" ? "compact" : "cards";
}