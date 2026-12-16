"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bike, Camera, ImageIcon } from "lucide-react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { toast } from "sonner";
import { CustomerHeader } from "@/components/customer/customer-header";
import { useRiderLocationPing } from "@/features/rider/use-rider-location";
import { OrderDeliveryMapPanel } from "@/components/orders/order-delivery-map-panel";
import { RiderEmptyState } from "@/features/rider/rider-empty-state";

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
  riderEarningSantim: number;
  deliveryFeeSantim: number;
};

async function uploadProof(
  deliveryId: string,
  file: File,
  kind: "handoff" | "payment",
) {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("kind", kind);
  const res = await fetch(`/api/rider/deliveries/${deliveryId}/proof`, {
    method: "POST",
    body: fd,
  });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error?.message ?? "Upload failed");
  return j.data?.proofPhotoKey as string;
}

export default function RiderActivePage() {
  const [items, setItems] = useState<Active[]>([]);
  const [loaded, setLoaded] = useState(false);
  const handoffRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const paymentRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const hasActive = items.some((i) =>
    ["assigned", "picked_up"].includes(i.status),
  );
  useRiderLocationPing(hasActive);

  const load = useCallback(() => {
    fetch("/api/rider/active")
      .then((r) => r.json())
      .then((j) => {
        if (j.data?.active) setItems(j.data.active as Active[]);
      })
      .finally(() => setLoaded(true));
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

  async function completeDelivery(
    deliveryId: string,
    method: "cash" | "telebirr" | "cbe",
    totalSantim: number,
  ) {
    const handoffFile = handoffRefs.current[deliveryId]?.files?.[0];
    if (!handoffFile) {
      toast.error("Add a photo of the order at the customer");
      return;
    }
    try {
      const handoffProofPhotoKey = await uploadProof(
        deliveryId,
        handoffFile,
        "handoff",
      );
      let proofPhotoKey: string | undefined;
      if (method === "telebirr" || method === "cbe") {
        const payFile = paymentRefs.current[deliveryId]?.files?.[0];
        if (!payFile) {
          toast.error("Upload payment screenshot (Telebirr / CBE)");
          return;
        }
        proofPhotoKey = await uploadProof(deliveryId, payFile, "payment");
      }
      const res = await fetch(`/api/rider/deliveries/${deliveryId}/deliver`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          collectedAmountSantim: method === "cash" ? totalSantim : undefined,
          handoffProofPhotoKey,
          proofPhotoKey,
        }),
      });
      const j = await res.json();
      if (res.ok) {
        toast.success("Delivered — earnings added to wallet");
        load();
      } else if (j.error?.code === "PAYMENT_PROOF_REQUIRED") {
        toast.error("Payment screenshot required");
      } else {
        toast.error(j.error?.message ?? "Could not complete delivery");
      }
    } catch {
      toast.error("Photo upload failed");
    }
  }

  if (loaded && items.length === 0) {
    return (
      <div className="flex min-w-0 flex-col pb-24">
        <CustomerHeader title="Active" backHref="/rider" />
        <div className="px-4 pt-2">
          <RiderEmptyState
            icon={Bike}
            title="No active delivery"
            description="Accept an offer on the Offers tab, then pick up from the café and complete delivery here with photos and payment proof."
          >
            <Button type="button" variant="outline" className="w-full" asChild>
              <Link href="/rider">View offers</Link>
            </Button>
          </RiderEmptyState>
        </div>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="flex min-w-0 flex-col pb-24">
        <CustomerHeader title="Active" backHref="/rider" />
        <p className="px-4 py-6 text-center text-sm text-text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 pb-24">
      <CustomerHeader title="Active" backHref="/rider" />
      <p className="px-4 text-xs text-text-muted">
        At delivery: photo of the order + payment proof (transfer). Earnings go to
        your wallet.
      </p>
      <div className="flex flex-col gap-4 px-4">
        {items.map((d) => (
          <Card key={d.deliveryId} className="flex flex-col gap-3 p-4">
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
              {d.status} · collect {formatETB(d.totalSantim)} (
              {d.paymentIntent})
            </p>
            <p className="text-sm font-medium text-accent">
              You earn {formatETB(d.riderEarningSantim)} (your % of{" "}
              {formatETB(d.deliveryFeeSantim)} delivery fee)
            </p>
            {d.status === "assigned" ? (
              <Button onClick={() => void pickup(d.deliveryId)}>Picked up</Button>
            ) : (
              <div className="flex flex-col gap-3 border-t border-border pt-3">
                <ProofField
                  id={`handoff-${d.deliveryId}`}
                  label="1. Photo of order at customer"
                  icon={Camera}
                  inputRef={(el) => {
                    handoffRefs.current[d.deliveryId] = el;
                  }}
                />
                {d.paymentIntent === "telebirr" || d.paymentIntent === "cbe" ? (
                  <ProofField
                    id={`pay-${d.deliveryId}`}
                    label={`2. ${d.paymentIntent} payment screenshot`}
                    icon={ImageIcon}
                    inputRef={(el) => {
                      paymentRefs.current[d.deliveryId] = el;
                    }}
                  />
                ) : null}
                <Button
                  onClick={() =>
                    void completeDelivery(
                      d.deliveryId,
                      d.paymentIntent === "telebirr"
                        ? "telebirr"
                        : d.paymentIntent === "cbe"
                          ? "cbe"
                          : "cash",
                      d.totalSantim,
                    )
                  }
                >
                  Complete delivery
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function ProofField({
  id,
  label,
  icon: Icon,
  inputRef,
}: {
  id: string;
  label: string;
  icon: typeof Camera;
  inputRef: (el: HTMLInputElement | null) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer flex-col gap-2 rounded-[var(--radius-md)] border border-dashed border-border-strong bg-surface-2/50 p-3"
    >
      <span className="flex items-center gap-2 text-xs font-semibold text-text">
        <Icon className="h-4 w-4 text-accent" aria-hidden />
        {label}
      </span>
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="text-xs text-text-muted file:mr-2 file:rounded-full file:border-0 file:bg-accent file:px-3 file:py-1 file:text-xs file:font-semibold file:text-on-accent"
      />
    </label>
  );
}