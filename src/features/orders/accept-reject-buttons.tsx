"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acceptOrder, rejectOrder } from "@/features/orders/actions";

export function AcceptRejectButtons({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        data-testid="order-accept"
        loading={pending}
        onClick={() =>
          start(async () => {
            await acceptOrder(orderId);
            toast.success("Order accepted");
          })
        }
      >
        Accept
      </Button>
      <Button
        size="sm"
        variant="outline"
        loading={pending}
        onClick={() =>
          start(async () => {
            await rejectOrder(orderId, "Rejected by staff");
            toast.success("Order rejected");
          })
        }
      >
        Reject
      </Button>
    </div>
  );
}