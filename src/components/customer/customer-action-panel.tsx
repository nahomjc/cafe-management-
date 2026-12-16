import { Card } from "@/components/ui/card";
import { MobileFixedDock } from "@/components/mobile/mobile-fixed-dock";
import { cn } from "@/lib/utils";

/** Mobile: fixed dock above tab bar. Desktop: sticky summary card in a grid column. */
export function CustomerActionPanel({
  children,
  className,
  mobileDockClassName,
  desktopClassName,
}: {
  children: React.ReactNode;
  className?: string;
  /** e.g. bottom offset above tab bar */
  mobileDockClassName?: string;
  desktopClassName?: string;
}) {
  const inner = (
    <div className={cn("p-4 lg:p-5", className)}>{children}</div>
  );

  return (
    <>
      <MobileFixedDock
        className={cn(
          "bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] lg:hidden",
          mobileDockClassName,
        )}
      >
        <div className="border-t border-border bg-bg-elevated/95 backdrop-blur">
          {inner}
        </div>
      </MobileFixedDock>

      <Card
        className={cn(
          "hidden border-border/80 bg-surface/95 shadow-lg lg:sticky lg:top-20 lg:block",
          desktopClassName,
        )}
      >
        {inner}
      </Card>
    </>
  );
}