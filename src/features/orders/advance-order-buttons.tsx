"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { advanceOrderStatus } from "@/features/orders/actions";

export function AdvanceOrderButtons({
  orderId,
  status,
  orderType,
}: {
  orderId: string;
  status: string;
  orderType: string;
}) {
  const to =
    status === "accepted"
      ? "preparing"
      : status === "preparing"
        ? "ready"
        : status === "ready"
          ? orderType === "delivery"
            ? "out_for_delivery"
            : "completed"
          : null;
  const [pending, start] = useTransition();
  if (!to) return null;

  return (
    <Button
      size="sm"
      data-testid={`advance-${to}`}
      loading={pending}
      onClick={() =>
        start(async () => {
          await advanceOrderStatus(orderId, to);
          toast.success("Status updated");
        })
      }
    >
      → {to.replace("_", " ")}
    </Button>
  );
}