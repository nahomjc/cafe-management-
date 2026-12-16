import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** Pulse block for map / chart areas while dynamic imports load. */
export function MapSkeleton({
  className,
  heightClass = "h-[220px]",
}: {
  className?: string;
  heightClass?: string;
}) {
  return (
    <Skeleton
      className={cn("w-full rounded-[var(--radius-lg)]", heightClass, className)}
      aria-hidden
    />
  );
}

export function CategoryChipsSkeleton({
  variant = "strip",
}: {
  variant?: "strip" | "grid" | "sidebar";
} = {}) {
  if (variant === "grid") {
    return (
      <div
        className="hidden grid-cols-3 gap-3 lg:grid xl:grid-cols-4 2xl:grid-cols-5"
        aria-hidden
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[72px] rounded-[var(--radius-lg)]" />
        ))}
      </div>
    );
  }
  if (variant === "sidebar") {
    return (
      <div className="hidden flex-col gap-2 lg:flex" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded-[var(--radius-md)]" />
        ))}
      </div>
    );
  }
  return (
    <div className="flex gap-2 overflow-hidden lg:hidden" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-[60px] w-[72px] shrink-0 rounded-[var(--radius-md)]" />
      ))}
    </div>
  );
}

export function MenuListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul className="flex flex-col gap-1" aria-busy>
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="flex items-center gap-3 border-b border-border/50 py-3 last:border-0"
        >
          <Skeleton className="h-14 w-14 shrink-0 rounded-[var(--radius-md)]" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3 max-w-[180px]" />
            <Skeleton className="h-3 w-full max-w-[240px]" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

export function MenuPageSkeleton() {
  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col bg-bg">
      <div className="border-b border-border/60 px-4 py-3">
        <Skeleton className="mx-auto h-6 w-24" />
      </div>
      <div className="px-4 pt-3">
        <CategoryChipsSkeleton />
      </div>
      <div className="flex-1 px-4 py-4">
        <MenuListSkeleton />
      </div>
    </div>
  );
}

export function CardSkeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4" aria-hidden>
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="mt-3 h-3 w-full max-w-sm" />
      ))}
    </div>
  );
}

export function AdminOrderCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface"
        >
          <Skeleton className="h-[150px] w-full rounded-none lg:h-[160px]" />
          <div className="p-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="mt-2 h-3 w-48" />
            <Skeleton className="mt-4 h-9 w-full max-w-[140px] rounded-[var(--radius-md)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TrackPageSkeleton() {
  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col pb-6" aria-busy>
      <div className="border-b border-border/60 px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-6 flex-1 max-w-[140px]" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-lg px-4 pt-3">
        <MapSkeleton heightClass="h-[min(42vh,340px)]" />
      </div>
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-4">
        <CardSkeleton lines={4} />
        <CardSkeleton lines={2} />
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4">
          <Skeleton className="h-4 w-28" />
          <div className="mt-4 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1 max-w-[200px]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderDetailSheetSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton className="h-4 w-full max-w-xs" />
      <ul className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </ul>
      <Skeleton className="h-5 w-28" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-[var(--radius-md)]" />
        <Skeleton className="h-9 w-24 rounded-[var(--radius-md)]" />
      </div>
    </div>
  );
}

export function ReportsPanelSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <CardSkeleton lines={4} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-24 rounded-[var(--radius-lg)]" />
        <Skeleton className="h-24 rounded-[var(--radius-lg)]" />
      </div>
      <Skeleton className="h-48 w-full rounded-[var(--radius-lg)]" />
    </div>
  );
}

/** Inline label placeholder inside a disabled submit button. */
export function SkeletonButtonLabel({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn("mx-auto h-4 w-24 bg-surface-2/80", className)}
      aria-hidden
    />
  );
}