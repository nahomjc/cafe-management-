"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { customerHeaderStickyTop } from "@/lib/customer-chrome";

export function CustomerHeader({
  title,
  backHref = "/",
  onBack,
  hideBack,
  right,
  className,
}: {
  title: string;
  backHref?: string;
  onBack?: () => void;
  /** Hide back control (e.g. app root tab). */
  hideBack?: boolean;
  right?: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname() ?? "";
  const stickyTop = customerHeaderStickyTop(pathname);

  const backClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface/80 text-text shadow-sm hover:bg-surface-2 hover:text-text";

  return (
    <header
      className={cn(
        "sticky z-30 flex shrink-0 items-center gap-2 border-b border-border/60 bg-bg/95 px-4 py-3 backdrop-blur-md",
        stickyTop,
        className,
      )}
    >
      {hideBack ? (
        <span className="w-9 shrink-0" aria-hidden />
      ) : onBack ? (
        <button type="button" onClick={onBack} className={backClass} aria-label="Go back">
          <ChevronLeft className="h-5 w-5" />
        </button>
      ) : (
        <Link href={backHref} className={backClass} aria-label="Go back">
          <ChevronLeft className="h-5 w-5" />
        </Link>
      )}
      {title ? (
        <h1 className="min-w-0 flex-1 font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
          {title}
        </h1>
      ) : (
        <span className="min-w-0 flex-1" />
      )}
      {right ? <div className="shrink-0">{right}</div> : <span className="w-9" />}
    </header>
  );
}