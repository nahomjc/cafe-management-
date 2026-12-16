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
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-bg pb-20",
        className,
      )}
    >
      {children}
    </div>
  );
}