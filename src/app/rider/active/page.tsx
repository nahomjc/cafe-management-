"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CustomerHeader } from "@/components/customer/customer-header";
import { useRiderLocationPing } from "@/features/rider/use-rider-location";
import { OrderDeliveryMapPanel } from "@/components/orders/order-delivery-map-panel";

type Active = {
  deliveryId: string;
  status: string;
  orderNumber: number;
  landmark: string;
  addressLabel?: string | null;
  destLat: number;
  destLng: number;
  totalSantim: number;
  paymentIntent: string;
};

export default function RiderActivePage() {
  const [items, setItems] = useState<Active[]>([]);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const hasActive = items.some((i) =>
    ["assigned", "picked_up"].includes(i.status),
  );
  useRiderLocationPing(hasActive);

  const load = useCallback(() => {
    fetch("/api/rider/active")
      .then((r) => r.json())
      .then((j) => {
        if (j.data?.active) setItems(j.data.active as Active[]);
      });
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [load]);

  async function pickup(deliveryId: string) {
    const res = await fetch(`/api/rider/deliveries/${deliveryId}/pickup`, {
      method: "POST",
    });
    if (res.ok) {
      toast.success("Picked up");
      load();
    }
  }

  async function deliverTransfer(
    deliveryId: string,
    method: "telebirr" | "cbe",
  ) {
    const input = fileRefs.current[deliveryId];
    const file = input?.files?.[0];
    if (!file) {
      toast.error("Upload payment screenshot first");
      return;
    }
    const fd = new FormData();
    fd.set("file", file);
    const up = await fetch(`/api/rider/deliveries/${deliveryId}/proof`, {
      method: "POST",
      body: fd,
    });
    const upJ = await up.json();
    if (!up.ok) {
      toast.error("Proof upload failed");
      return;
    }
    const proofPhotoKey = upJ.data?.proofPhotoKey as string;
    const res = await fetch(`/api/rider/deliveries/${deliveryId}/deliver`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, proofPhotoKey }),
    });
    const j = await res.json();
    if (res.ok) {
      toast.success("Delivered");
      load();
    } else if (j.error?.code === "PAYMENT_PROOF_REQUIRED") {
      toast.error("Proof still required");
    } else toast.error("Could not complete delivery");
  }

  async function deliverCash(deliveryId: string) {
    const total = items.find((i) => i.deliveryId === deliveryId)?.totalSantim;
    const res = await fetch(`/api/rider/deliveries/${deliveryId}/deliver`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: "cash",
        collectedAmountSantim: total,
      }),
    });
    if (res.ok) {
      toast.success("Delivered");
      load();
    } else toast.error("Could not complete delivery");
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col">
        <CustomerHeader title="Active" backHref="/rider" />
        <p className="px-4 py-6 text-text-muted">No active delivery. Check Offers.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <CustomerHeader title="Active" backHref="/rider" />
      <p className="px-4 text-xs text-text-muted">
        Location is shared while you have an active delivery (for customer tracking).
      </p>
      <div className="flex flex-col gap-4 px-4 pb-4">
      {items.map((d) => (
        <Card key={d.deliveryId} className="flex flex-col gap-2">
          <CardTitle>#{d.orderNumber}</CardTitle>
          <p className="text-sm text-text-muted">{d.landmark}</p>
          <OrderDeliveryMapPanel
            destLat={d.destLat}
            destLng={d.destLng}
            landmark={d.landmark}
            addressLabel={d.addressLabel}
            mapsLinkLabel="Navigate to customer"
          />
          <p className="text-sm">
            {d.status} · {formatETB(d.totalSantim)} ({d.paymentIntent})
          </p>
          {d.status === "assigned" ? (
            <Button onClick={() => void pickup(d.deliveryId)}>Picked up</Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Button onClick={() => void deliverCash(d.deliveryId)}>
                Mark delivered (cash)
              </Button>
              {(d.paymentIntent === "telebirr" || d.paymentIntent === "cbe") && (
                <>
                  <input
                    ref={(el) => {
                      fileRefs.current[d.deliveryId] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="text-sm"
                  />
                  <Button
                    variant="outline"
                    onClick={() =>
                      void deliverTransfer(
                        d.deliveryId,
                        d.paymentIntent as "telebirr" | "cbe",
                      )
                    }
                  >
                    Deliver with {d.paymentIntent} proof
                  </Button>
                </>
              )}
            </div>
          )}
        </Card>
      ))}
      </div>
    </div>
  );
}