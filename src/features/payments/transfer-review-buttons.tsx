"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { rejectPayment, verifyPayment } from "@/features/payments/actions";

export function TransferReviewButtons({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        loading={pending}
        onClick={() =>
          start(async () => {
            await verifyPayment(orderId);
            toast.success("Payment verified");
          })
        }
      >
        Verify
      </Button>
      <Button
        size="sm"
        variant="outline"
        loading={pending}
        onClick={() =>
          start(async () => {
            await rejectPayment(orderId, "Does not match cafe account");
            toast.success("Payment rejected");
          })
        }
      >
        Reject
      </Button>
    </div>
  );
}