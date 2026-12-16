import { CUSTOMER_DOCK_INNER } from "@/lib/customer-layout";
import { cn } from "@/lib/utils";

/** Fixed bar aligned to the customer mobile shell (max 480px), centered on wider viewports. */
export function MobileFixedDock({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 z-20 flex justify-center px-0",
        className,
      )}
      style={style}
    >
      <div className={cn("pointer-events-auto", CUSTOMER_DOCK_INNER)}>{children}</div>
    </div>
  );
}