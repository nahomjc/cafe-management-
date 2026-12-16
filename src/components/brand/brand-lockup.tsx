import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLockupProps = {
  className?: string;
  /** Full wordmark beside the mark; use `mark` on very tight headers. */
  variant?: "full" | "mark";
  href?: string;
  /** Sidebar etc. — show wordmark even when the container is narrower than 380px. */
  wordmarkVisibility?: "responsive" | "always";
  ariaLabel?: string;
};

export function BrandLockup({
  className,
  variant = "full",
  href = "/",
  wordmarkVisibility = "responsive",
  ariaLabel = "Barachiel Coffee — home",
}: BrandLockupProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-w-0 items-center gap-2.5 rounded-[var(--radius-md)] outline-none",
        "transition-opacity hover:opacity-95",
        "focus-visible:ring-2 focus-visible:ring-accent-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        className,
      )}
      aria-label={ariaLabel}
    >
      <span
        className={cn(
          "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl",
          "bg-gradient-to-br from-surface-2 to-surface-3",
          "ring-1 ring-border/90 shadow-[0_2px_16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)]",
          "transition duration-300 group-hover:ring-accent/55",
        )}
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.22),transparent_65%)] opacity-80"
          aria-hidden
        />
        <Image
          src="/brand/barachiel-logo.webp"
          alt=""
          width={36}
          height={36}
          className="relative h-9 w-9 rounded-full object-cover"
          sizes="36px"
          priority
        />
      </span>
      {variant === "full" ? (
        <span
          className={cn(
            "min-w-0 flex-col gap-0.5 leading-none",
            wordmarkVisibility === "always"
              ? "flex"
              : "hidden min-[380px]:flex",
          )}
        >
          <span className="truncate font-[family-name:var(--font-heading)] text-[13px] font-extrabold tracking-[0.06em] text-text sm:tracking-[0.08em]">
            BARACHIEL
          </span>
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-accent sm:tracking-[0.22em]">
            Coffee
          </span>
        </span>
      ) : null}
    </Link>
  );
}

/** @deprecated Use BrandLockup */
export function BrandLogoMark(props: { className?: string }) {
  return <BrandLockup variant="mark" {...props} />;
}