import { AdminTableCard } from "@/components/admin/admin-page";
import { cn } from "@/lib/utils";

export function AdminChartCard({
  title,
  description,
  children,
  className,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <AdminTableCard className={cn(className)}>
      <div className="flex items-start justify-between gap-3 border-b border-border/60 px-5 py-4 md:px-6">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-tight">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs text-text-muted">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="px-2 pb-4 pt-2 md:px-4 md:pb-5">{children}</div>
    </AdminTableCard>
  );
}