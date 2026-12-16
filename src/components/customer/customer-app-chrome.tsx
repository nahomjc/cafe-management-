"use client";

import { usePathname } from "next/navigation";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { CustomerAccountMenu } from "@/components/customer/customer-account-menu";
import { isCustomerChromeHidden } from "@/lib/customer-chrome";
import { cn } from "@/lib/utils";

export function CustomerAppChrome() {
  const pathname = usePathname();
  const hidden = isCustomerChromeHidden(pathname ?? "");

  if (hidden) return null;

  return (
    <>
      <header
        data-customer-chrome
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50",
          "border-b border-white/[0.06]",
          "bg-bg/80 backdrop-blur-xl backdrop-saturate-150",
          "supports-[backdrop-filter]:bg-bg/65",
        )}
      >
        <div
          className="pointer-events-auto mx-auto flex h-14 w-full min-w-0 max-w-[480px] items-center justify-between gap-2 px-3 min-[380px]:gap-3 min-[380px]:px-4"
          style={{ paddingTop: "max(0px, env(safe-area-inset-top))" }}
        >
          <BrandLockup className="min-w-0 flex-1" />
          <CustomerAccountMenu className="shrink-0" />
        </div>
        <div
          className="h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent opacity-80"
          aria-hidden
        />
      </header>
      <div
        className="shrink-0"
        style={{ height: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}
        aria-hidden
      />
    </>
  );
}