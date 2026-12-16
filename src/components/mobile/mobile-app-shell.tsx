import { cn } from "@/lib/utils";

/** Shared mobile chrome (customer + rider): dark bg, max width, bottom tab padding. */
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
        "mx-auto flex min-h-dvh w-full min-w-0 max-w-[480px] flex-col overflow-x-clip bg-bg pb-[calc(5rem+env(safe-area-inset-bottom,0px))]",
        className,
      )}
    >
      {children}
    </div>
  );
}