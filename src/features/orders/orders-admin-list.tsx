"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { AcceptRejectButtons } from "@/features/orders/accept-reject-buttons";
import { AdvanceOrderButtons } from "@/features/orders/advance-order-buttons";
import { OrderDetailSheet } from "@/features/orders/order-detail-sheet";

export type OrderRow = {
  id: string;
  orderNumber: number;
  status: string;
  type: string;
  customerName: string | null;
  totalSantim: number;
};

export function OrdersAdminList({ rows }: { rows: OrderRow[] }) {
  const params = useSearchParams();
  const highlight = params.get("highlight");
  const [selected, setSelected] = useState<string | null>(highlight);

  const ordered = useMemo(() => rows, [rows]);

  return (
    <>
      {ordered.map((o) => (
        <Card
          key={o.id}
          className="flex cursor-pointer flex-col gap-2 transition-colors hover:border-accent"
          onClick={() => setSelected(o.id)}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>#{o.orderNumber}</CardTitle>
            <Badge tone={o.status === "pending" ? "new" : "muted"}>
              {o.status}
            </Badge>
          </div>
          <p className="flex flex-wrap items-center gap-1 text-sm text-text-muted">
            <span>
              {o.customerName ?? "Walk-in"} · {o.type.replace("_", " ")} ·{" "}
              {formatETB(o.totalSantim)}
            </span>
            {o.type === "delivery" ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                <MapPin className="h-3 w-3" aria-hidden />
                Map
              </span>
            ) : null}
          </p>
          <div
            className="flex flex-wrap gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {o.status === "pending" ? (
              <AcceptRejectButtons orderId={o.id} />
            ) : (
              <AdvanceOrderButtons
                orderId={o.id}
                status={o.status}
                orderType={o.type}
              />
            )}
          </div>
        </Card>
      ))}
      <OrderDetailSheet
        key={selected ?? "closed"}
        orderId={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}