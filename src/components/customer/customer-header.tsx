"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CUSTOMER_HEADER_STICKY_TOP,
  isCustomerChromeHidden,
} from "@/lib/customer-chrome";

export function CustomerHeader({
  title,
  backHref = "/",
  onBack,
  right,
  className,
}: {
  title: string;
  backHref?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const chromeHidden = isCustomerChromeHidden(pathname ?? "");

  const backClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text";

  return (
    <header
      className={cn(
        "sticky z-30 flex items-center gap-2 border-b border-border/60 bg-bg/95 px-4 py-3 backdrop-blur-md",
        chromeHidden ? "top-0" : CUSTOMER_HEADER_STICKY_TOP,
        className,
      )}
    >
      {onBack ? (
        <button type="button" onClick={onBack} className={backClass} aria-label="Go back">
          <ChevronLeft className="h-5 w-5" />
        </button>
      ) : (
        <Link href={backHref} className={backClass} aria-label="Go back">
          <ChevronLeft className="h-5 w-5" />
        </Link>
      )}
      <h1 className="min-w-0 flex-1 font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
        {title}
      </h1>
      {right ? <div className="shrink-0">{right}</div> : <span className="w-9" />}
    </header>
  );
}