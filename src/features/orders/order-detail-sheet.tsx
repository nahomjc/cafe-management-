"use client";

import { useEffect, useState, useTransition } from "react";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AcceptRejectButtons } from "@/features/orders/accept-reject-buttons";
import { AdvanceOrderButtons } from "@/features/orders/advance-order-buttons";
import { MarkDeliveredPanel } from "@/features/orders/mark-delivered-panel";
import { fetchOrderDetail } from "@/features/orders/queries";
import { OrderDetailSheetSkeleton } from "@/components/ui/loading-skeletons";
import { OrderDeliveryMapPanel } from "@/components/orders/order-delivery-map-panel";

type Detail = NonNullable<Awaited<ReturnType<typeof fetchOrderDetail>>>;

export function OrderDetailSheet({
  orderId,
  onClose,
}: {
  orderId: string | null;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, start] = useTransition();

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    start(async () => {
      const d = await fetchOrderDetail(orderId);
      if (!cancelled) setDetail(d);
    });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  useEffect(() => {
    if (!orderId || !detail?.delivery?.riderId) return;
    const tracking =
      ["assigned", "picked_up", "offered"].includes(detail.delivery.status) ||
      detail.order.status === "out_for_delivery";
    if (!tracking) return;

    const id = window.setInterval(() => {
      start(async () => {
        const d = await fetchOrderDetail(orderId);
        if (d) setDetail(d);
      });
    }, 8000);
    return () => window.clearInterval(id);
  }, [orderId, detail?.delivery?.riderId, detail?.delivery?.status, detail?.order.status]);

  if (!orderId) return null;

  const payment = detail?.payment;
  const needsProof =
    Boolean(payment) &&
    (payment?.method === "telebirr" || payment?.method === "cbe") &&
    !payment?.proofPhotoKey &&
    payment.status !== "verified";

  const showDeliver = detail?.order.status === "out_for_delivery";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <button
        type="button"
        className="flex-1"
        aria-label="Close"
        onClick={onClose}
      />
      <aside className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-border bg-bg-elevated p-4 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">
            {detail ? `Order #${detail.order.orderNumber}` : "Order"}
          </h2>
          <Button size="sm" variant="ghost" type="button" onClick={onClose}>
            Close
          </Button>
        </div>
        {loading && !detail ? <OrderDetailSheetSkeleton /> : null}
        {detail && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="muted">{detail.order.status}</Badge>
              <span className="text-sm text-text-muted">
                {detail.order.type.replace("_", " ")}
              </span>
            </div>
            <p className="text-sm">
              {detail.order.customerName ?? "—"} · {detail.order.customerPhone ?? ""}
            </p>
            {detail.order.notes && (
              <p className="text-sm text-text-muted">Note: {detail.order.notes}</p>
            )}
            {detail.order.type === "delivery" && detail.delivery && (
              <OrderDeliveryMapPanel
                destLat={Number(detail.delivery.destLat)}
                destLng={Number(detail.delivery.destLng)}
                landmark={detail.delivery.landmarkNote}
                addressLabel={detail.delivery.addressLabel}
                rider={
                  detail.assignedRider
                    ? {
                        name: detail.assignedRider.name,
                        phone: detail.assignedRider.phone,
                        lat: detail.assignedRider.lastLat
                          ? Number(detail.assignedRider.lastLat)
                          : null,
                        lng: detail.assignedRider.lastLng
                          ? Number(detail.assignedRider.lastLng)
                          : null,
                        bikeLabel: detail.assignedRider.bikeLabel,
                        bikeIdentifier: detail.assignedRider.bikeIdentifier,
                      }
                    : null
                }
              />
            )}
            <ul className="flex flex-col gap-1 text-sm">
              {detail.items.map((i) => (
                <li key={i.id}>
                  {i.quantity}× {i.nameSnapshot} · {formatETB(i.lineTotalSantim)}
                </li>
              ))}
            </ul>
            <p className="font-semibold">{formatETB(detail.order.totalSantim)}</p>
            {payment && (
              <p className="text-sm text-text-muted">
                Payment: {payment.method} ({payment.status})
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {detail.order.status === "pending" ? (
                <AcceptRejectButtons orderId={detail.order.id} />
              ) : (
                <AdvanceOrderButtons
                  orderId={detail.order.id}
                  status={detail.order.status}
                  orderType={detail.order.type}
                />
              )}
            </div>
            {showDeliver && detail.order.type === "delivery" && (
              <MarkDeliveredPanel
                orderId={detail.order.id}
                paymentMethod={payment?.method ?? "cash"}
                needsProof={needsProof}
              />
            )}
          </>
        )}
      </aside>
    </div>
  );
}