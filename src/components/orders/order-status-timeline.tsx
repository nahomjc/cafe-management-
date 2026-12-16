import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "pending", label: "Order received" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "completed", label: "Completed" },
];

type HistoryRow = {
  toStatus: string;
  createdAt: string;
};

export function OrderStatusTimeline({
  status,
  history,
  isDelivery,
  variant = "default",
}: {
  status: string;
  history: HistoryRow[];
  isDelivery: boolean;
  variant?: "default" | "track";
}) {
  const steps = isDelivery
    ? STEPS
    : STEPS.filter((s) => s.key !== "out_for_delivery");

  const timeByStatus = new Map<string, string>();
  for (const h of history) {
    timeByStatus.set(h.toStatus, h.createdAt);
  }

  const activeIndex = steps.findIndex((s) => s.key === status);
  const terminal = status === "cancelled" || status === "rejected";
  const track = variant === "track";

  return (
    <ol className={cn("flex flex-col", track ? "gap-0" : "gap-3")}>
      {steps.map((step, i) => {
        const done =
          !terminal && (status === "completed" || activeIndex > i);
        const current = step.key === status && status !== "completed";
        const isLast = i === steps.length - 1;

        return (
          <li
            key={step.key}
            className={cn("flex items-stretch gap-3", track && !isLast && "pb-1")}
          >
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  track ? "size-8" : "mt-1 size-2.5 border-transparent",
                  track && done && "border-accent bg-accent text-on-accent",
                  track && current && !done && "border-accent bg-accent-soft",
                  track && !done && !current && "border-border bg-surface-2",
                  !track && (done || current) && "border-transparent bg-accent",
                  !track && !done && !current && "border-transparent bg-border",
                )}
              >
                {track && done ? (
                  <Check className="size-4" strokeWidth={2.5} aria-hidden />
                ) : track && current ? (
                  <span className="size-2.5 rounded-full bg-accent" aria-hidden />
                ) : null}
              </span>
              {track && !isLast ? (
                <span
                  className={cn(
                    "my-1 w-0.5 flex-1 min-h-[1.25rem] rounded-full",
                    done ? "bg-accent/50" : "bg-border",
                  )}
                  aria-hidden
                />
              ) : null}
            </div>
            <div className={cn(track ? "pb-5 pt-0.5" : undefined)}>
              <p
                className={cn(
                  "text-sm font-medium",
                  current ? "text-accent" : done ? "text-text" : "text-text-muted",
                )}
              >
                {step.label}
              </p>
              {timeByStatus.get(step.key) ? (
                <p className="text-xs text-text-muted">
                  {new Date(timeByStatus.get(step.key)!).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              ) : current ? (
                <p className="text-xs text-text-subtle">In progress</p>
              ) : null}
            </div>
          </li>
        );
      })}
      {terminal ? (
        <p className="mt-2 text-sm font-medium text-danger">Order {status}</p>
      ) : null}
    </ol>
  );
}