"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type PendingOrder = {
  id: string;
  orderNumber: number;
  totalSantim: number;
  customerName: string | null;
};

export function NewOrderAlert() {
  const router = useRouter();
  const seen = useRef<Set<number>>(new Set());
  const initialized = useRef(false);
  const [panel, setPanel] = useState<PendingOrder[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/admin/orders/pending", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { orders: PendingOrder[] };
        if (cancelled) return;

        const fresh = data.orders.filter((o) => !seen.current.has(o.orderNumber));
        if (initialized.current && fresh.length > 0) {
          try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 880;
            gain.gain.value = 0.08;
            osc.start();
            setTimeout(() => {
              osc.stop();
              void ctx.close();
            }, 180);
          } catch {
            /* autoplay policy */
          }
          for (const o of fresh) {
            toast(`New order #${o.orderNumber}`, {
              description: `${o.customerName ?? "Customer"} · ETB ${(o.totalSantim / 100).toFixed(2)}`,
              action: {
                label: "View",
                onClick: () => router.push(`/admin/orders?highlight=${o.id}`),
              },
            });
          }
        }
        for (const o of data.orders) {
          seen.current.add(o.orderNumber);
        }
        initialized.current = true;
        setPanel(data.orders);
      } catch {
        /* ignore */
      }
    }

    void poll();
    const id = window.setInterval(poll, 8000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [router]);

  if (panel.length === 0) return null;

  return (
    <PendingPanel
      orders={panel}
      onDismiss={() => setPanel([])}
      onOpen={(orderId) => router.push(`/admin/orders?highlight=${orderId}`)}
    />
  );
}

function PendingPanel({
  orders,
  onDismiss,
  onOpen,
}: {
  orders: PendingOrder[];
  onDismiss: () => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 rounded-[var(--radius-lg)] border border-accent bg-bg-elevated p-3 shadow-lg">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-accent">
          {orders.length} pending order{orders.length === 1 ? "" : "s"}
        </p>
        <Button size="sm" variant="ghost" type="button" onClick={onDismiss}>
          Hide
        </Button>
      </div>
      {orders.slice(0, 3).map((o) => (
        <button
          key={o.id}
          type="button"
          className="rounded-[var(--radius-md)] bg-surface-2 px-2 py-1.5 text-left text-sm hover:bg-surface-3"
          onClick={() => onOpen(o.id)}
        >
          #{o.orderNumber} · ETB {(o.totalSantim / 100).toFixed(2)}
        </button>
      ))}
    </div>
  );
}