"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { advanceOrderStatus } from "@/features/orders/actions";

export function KitchenTicket({
  orderId,
  orderNumber,
  status,
  elapsedMin,
  items,
}: {
  orderId: string;
  orderNumber: number;
  status: string;
  elapsedMin: number;
  items: { name: string; qty: number }[];
}) {
  const [pending, start] = useTransition();

  const next =
    status === "accepted"
      ? ("preparing" as const)
      : status === "preparing"
        ? ("ready" as const)
        : null;

  return (
    <Card className="gap-2">
      <CardTitle>#{orderNumber}</CardTitle>
      <p className="text-xs text-text-muted">{elapsedMin} min</p>
      <ul className="text-sm">
        {items.map((i, idx) => (
          <li key={idx}>
            {i.qty}× {i.name}
          </li>
        ))}
      </ul>
      {next ? (
        <Button
          size="lg"
          className="w-full"
          data-testid={
            next === "preparing"
              ? `kitchen-start-${orderNumber}`
              : `kitchen-ready-${orderNumber}`
          }
          loading={pending}
          onClick={() =>
            start(async () => {
              await advanceOrderStatus(orderId, next);
              toast.success(next === "preparing" ? "Started" : "Ready");
            })
          }
        >
          {next === "preparing" ? "Start" : "Ready"}
        </Button>
      ) : null}
    </Card>
  );
}