"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Default true — uses destructive button styling. */
  destructive?: boolean;
  pending?: boolean;
  onConfirm: () => void | Promise<void>;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  destructive = true,
  pending: pendingProp,
  onConfirm,
}: ConfirmDialogProps) {
  const [internalPending, setInternalPending] = useState(false);
  const pending = pendingProp ?? internalPending;

  async function handleConfirm() {
    if (pending) return;
    const run = async () => {
      if (pendingProp === undefined) setInternalPending(true);
      try {
        await onConfirm();
        onOpenChange(false);
      } finally {
        if (pendingProp === undefined) setInternalPending(false);
      }
    };
    void run();
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/70" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-[100] w-[min(100%,24rem)] -translate-x-1/2 -translate-y-1/2",
            "rounded-[var(--radius-lg)] border border-border bg-bg-elevated p-6 shadow-2xl outline-none",
          )}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Dialog.Title className="font-[family-name:var(--font-heading)] text-lg font-semibold text-text">
            {title}
          </Dialog.Title>
          {description ? (
            <Dialog.Description className="mt-2 text-sm leading-relaxed text-text-muted">
              {description}
            </Dialog.Description>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center justify-start gap-2">
            <Dialog.Close asChild>
              <Button type="button" size="sm" variant="outline" disabled={pending}>
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button
              type="button"
              size="sm"
              variant={destructive ? "destructive" : "primary"}
              loading={pending}
              onClick={() => void handleConfirm()}
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export type ConfirmRequest = Omit<ConfirmDialogProps, "open" | "onOpenChange" | "pending">;

/** Opens a styled confirm dialog instead of `window.confirm`. Render `dialog` once in your tree. */
export function useConfirmDialog() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);

  const confirm = useCallback((opts: ConfirmRequest) => {
    setRequest(opts);
  }, []);

  const dismiss = useCallback(() => {
    setRequest(null);
  }, []);

  const dialog = (
    <ConfirmDialog
      open={request !== null}
      onOpenChange={(open) => {
        if (!open) setRequest(null);
      }}
      title={request?.title ?? ""}
      description={request?.description}
      confirmLabel={request?.confirmLabel}
      cancelLabel={request?.cancelLabel}
      destructive={request?.destructive}
      onConfirm={async () => {
        if (!request) return;
        await request.onConfirm();
        setRequest(null);
      }}
    />
  );

  return { confirm, dismiss, dialog };
}