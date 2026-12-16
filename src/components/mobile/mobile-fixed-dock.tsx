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
      <div className="pointer-events-auto w-full max-w-[480px] px-4">{children}</div>
    </div>
  );
}