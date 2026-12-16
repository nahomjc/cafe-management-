"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { setCustomerBlocked } from "@/features/customers/admin-actions";

export function CustomerBlockControls({
  customerId,
  isBlocked,
  name,
}: {
  customerId: string;
  isBlocked: boolean;
  name: string;
}) {
  const router = useRouter();
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  function requestToggle() {
    confirm({
      title: isBlocked ? `Unblock ${name}?` : `Block ${name}?`,
      description: isBlocked
        ? "They can sign in and place orders again."
        : "They will be signed out and cannot place new orders.",
      confirmLabel: isBlocked ? "Unblock" : "Block",
      destructive: !isBlocked,
      onConfirm: async () => {
        const formData = new FormData();
        formData.set("customerId", customerId);
        formData.set("isBlocked", isBlocked ? "false" : "true");
        try {
          await setCustomerBlocked(formData);
          toast.success(isBlocked ? "Customer unblocked" : "Customer blocked");
          router.refresh();
        } catch {
          toast.error("Could not update block status");
          throw new Error("block failed");
        }
      },
    });
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Account access</p>
          <p className="mt-0.5 text-xs text-text-muted">
            Blocked customers cannot sign in or place new orders.
          </p>
        </div>
        <Badge tone={isBlocked ? "danger" : "success"}>
          {isBlocked ? "Blocked" : "Active"}
        </Badge>
      </div>
      <Button
        type="button"
        size="sm"
        className="mt-4"
        variant={isBlocked ? "outline" : "destructive"}
        onClick={requestToggle}
      >
        {isBlocked ? "Unblock customer" : "Block customer"}
      </Button>
      {confirmDialog}
    </div>
  );
}