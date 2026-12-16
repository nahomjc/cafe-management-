import { cn } from "@/lib/utils";

/** Shared shell: phone-width on small screens; full main column on lg+ (customer layout adds sidebar). */
export function MobileAppShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh w-full min-w-0 flex-col overflow-x-clip bg-bg",
        "max-w-[480px] pb-[calc(5rem+env(safe-area-inset-bottom,0px))]",
        "lg:mx-0 lg:max-w-none lg:bg-gradient-to-b lg:from-bg lg:to-[#0c0c0d] lg:pb-8",
        className,
      )}
    >
      {children}
    </div>
  );
}