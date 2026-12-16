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
}: {
  status: string;
  history: HistoryRow[];
  isDelivery: boolean;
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

  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, i) => {
        const done =
          !terminal &&
          (activeIndex >= i || status === "completed");
        const current = step.key === status;
        return (
          <li key={step.key} className="flex items-start gap-3">
            <span
              className={cn(
                "mt-1 size-2.5 shrink-0 rounded-full",
                done || current ? "bg-accent" : "bg-border",
              )}
            />
            <div>
              <p
                className={cn(
                  "text-sm font-medium",
                  current ? "text-accent" : "text-text",
                )}
              >
                {step.label}
              </p>
              {timeByStatus.get(step.key) ? (
                <p className="text-xs text-text-muted">
                  {new Date(timeByStatus.get(step.key)!).toLocaleString()}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
      {terminal ? (
        <p className="text-sm text-danger">Order {status}</p>
      ) : null}
    </ol>
  );
}