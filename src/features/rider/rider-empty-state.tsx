import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function RiderEmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "flex w-full min-w-0 flex-col items-center border-border/80 bg-surface/90 p-6 text-center",
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft">
        <Icon className="h-7 w-7 text-accent" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="mt-4 text-base font-semibold text-text">{title}</h2>
      <p className="mt-2 max-w-[20rem] text-pretty text-sm leading-relaxed text-text-muted">
        {description}
      </p>
      {children ? <div className="mt-5 w-full max-w-sm">{children}</div> : null}
    </Card>
  );
}