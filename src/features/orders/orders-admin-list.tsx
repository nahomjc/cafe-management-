"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { MapPin, Store } from "lucide-react";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { AdminOrderMiniMap } from "@/components/map/admin-order-mini-map";
import {
  CAFE_ORIGIN_LAT,
  CAFE_ORIGIN_LNG,
} from "@/lib/geo/cafe-origin";
import { AcceptRejectButtons } from "@/features/orders/accept-reject-buttons";
import { AdvanceOrderButtons } from "@/features/orders/advance-order-buttons";
import { OrderDetailSheet } from "@/features/orders/order-detail-sheet";
import { cn } from "@/lib/utils";

export type OrderRow = {
  id: string;
  orderNumber: number;
  status: string;
  type: string;
  customerName: string | null;
  customerPhone: string | null;
  totalSantim: number;
  deliveryDestLat: string | null;
  deliveryDestLng: string | null;
  deliveryLandmark: string | null;
  riderLastLat: string | null;
  riderLastLng: string | null;
};

function parseCoord(v: string | null | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function customerLabel(row: OrderRow) {
  return row.customerName?.trim() || row.customerPhone?.trim() || "Walk-in";
}

function OrderCardMap({ row }: { row: OrderRow }) {
  const destLat = parseCoord(row.deliveryDestLat);
  const destLng = parseCoord(row.deliveryDestLng);
  const riderLat = parseCoord(row.riderLastLat);
  const riderLng = parseCoord(row.riderLastLng);

  if (row.type === "delivery" && destLat != null && destLng != null) {
    return (
      <AdminOrderMiniMap
        className="relative h-[150px] w-full bg-surface-3 lg:h-[160px]"
        destLat={destLat}
        destLng={destLng}
        riderLat={riderLat}
        riderLng={riderLng}
      />
    );
  }

  return (
    <div className="relative flex h-[150px] w-full items-center justify-center overflow-hidden bg-surface-3 lg:h-[160px]">
      <AdminOrderMiniMap
        className="absolute inset-0 opacity-70"
        destLat={CAFE_ORIGIN_LAT}
        destLng={CAFE_ORIGIN_LNG}
      />
      <span className="relative z-[1] inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-bg/85 px-3 py-1.5 text-xs font-medium text-text-muted backdrop-blur-sm">
        <Store className="size-3.5 text-accent" aria-hidden />
        {row.type === "dine_in" ? "Dine-in · café" : "Takeaway · café"}
      </span>
    </div>
  );
}

function OrderActions({ row }: { row: OrderRow }) {
  return (
    <div
      className="flex flex-wrap gap-2"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {row.status === "pending" ? (
        <AcceptRejectButtons orderId={row.id} />
      ) : (
        <AdvanceOrderButtons
          orderId={row.id}
          status={row.status}
          orderType={row.type}
        />
      )}
    </div>
  );
}

function OrderCard({
  row,
  highlighted,
  onSelect,
}: {
  row: OrderRow;
  highlighted: boolean;
  onSelect: () => void;
}) {
  const name = customerLabel(row);
  const destLat = parseCoord(row.deliveryDestLat);
  const destLng = parseCoord(row.deliveryDestLng);

  return (
    <Card
      className={cn(
        "flex cursor-pointer flex-col overflow-hidden p-0 transition-colors hover:border-accent/50",
        highlighted && "border-accent ring-1 ring-accent/40",
      )}
      onClick={onSelect}
    >
      <OrderCardMap row={row} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
              {name}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              Order #{row.orderNumber} · {row.type.replace("_", " ")} ·{" "}
              {formatETB(row.totalSantim)}
            </p>
          </div>
          <Badge tone={row.status === "pending" ? "new" : "muted"} className="shrink-0">
            {row.status}
          </Badge>
        </div>
        {row.type === "delivery" && row.deliveryLandmark ? (
          <p className="flex items-start gap-1 text-xs text-text-subtle line-clamp-2">
            <MapPin className="mt-0.5 size-3 shrink-0 text-accent" aria-hidden />
            {row.deliveryLandmark}
          </p>
        ) : null}
        {destLat != null && destLng != null ? (
          <p className="text-[10px] tabular-nums text-text-subtle">
            {destLat.toFixed(5)}, {destLng.toFixed(5)}
          </p>
        ) : null}
        <OrderActions row={row} />
      </div>
    </Card>
  );
}

function OrderCompactRow({
  row,
  highlighted,
  onSelect,
}: {
  row: OrderRow;
  highlighted: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      className={cn(
        "flex cursor-pointer flex-col gap-2 transition-colors hover:border-accent",
        highlighted && "border-accent ring-1 ring-accent/40",
      )}
      onClick={onSelect}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>#{row.orderNumber}</CardTitle>
        <Badge tone={row.status === "pending" ? "new" : "muted"}>
          {row.status}
        </Badge>
      </div>
      <p className="text-sm text-text-muted">
        {customerLabel(row)} · {row.type.replace("_", " ")} ·{" "}
        {formatETB(row.totalSantim)}
      </p>
      <OrderActions row={row} />
    </Card>
  );
}

export function OrdersAdminList({
  rows,
  view = "cards",
}: {
  rows: OrderRow[];
  view?: "cards" | "compact";
}) {
  const params = useSearchParams();
  const highlight = params.get("highlight");
  const [selected, setSelected] = useState<string | null>(highlight);

  const ordered = useMemo(() => rows, [rows]);

  return (
    <>
      {view === "compact" ? (
        <div className="flex flex-col gap-3">
          {ordered.map((o) => (
            <OrderCompactRow
              key={o.id}
              row={o}
              highlighted={highlight === o.id}
              onSelect={() => setSelected(o.id)}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ordered.map((o) => (
            <OrderCard
              key={o.id}
              row={o}
              highlighted={highlight === o.id}
              onSelect={() => setSelected(o.id)}
            />
          ))}
        </div>
      )}
      <OrderDetailSheet
        key={selected ?? "closed"}
        orderId={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}