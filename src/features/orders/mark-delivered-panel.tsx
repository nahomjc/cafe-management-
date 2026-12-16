"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  completeOrderWithPayment,
  uploadOrderProof,
} from "@/features/payments/actions";

export function MarkDeliveredPanel({
  orderId,
  paymentMethod,
  needsProof,
}: {
  orderId: string;
  paymentMethod: string;
  needsProof: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <p className="text-sm font-medium">Mark delivered / complete</p>
      {needsProof && (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-text-muted">
            Transfer order — upload payment proof before completing.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="text-sm"
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          loading={pending}
          loadingSkeletonClassName="w-28"
          onClick={() =>
            start(async () => {
              try {
                if (needsProof && fileRef.current?.files?.[0]) {
                  const fd = new FormData();
                  fd.set("file", fileRef.current.files[0]);
                  await uploadOrderProof(orderId, fd);
                }
                const method =
                  paymentMethod === "telebirr" || paymentMethod === "cbe"
                    ? paymentMethod
                    : "cash";
                await completeOrderWithPayment(orderId, method);
                toast.success("Order completed");
              } catch (e) {
                const msg = e instanceof Error ? e.message : "FAILED";
                toast.error(
                  msg === "PAYMENT_PROOF_REQUIRED"
                    ? "Upload proof first"
                    : "Could not complete",
                );
              }
            })
          }
        >
          Complete order
        </Button>
      </div>
    </div>
  );
}