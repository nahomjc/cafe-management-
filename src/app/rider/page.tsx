"use client";

import { useCallback, useEffect, useState } from "react";
import { PackageOpen, Radio, WifiOff } from "lucide-react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CustomerHeader } from "@/components/customer/customer-header";
import { RiderEmptyState } from "@/features/rider/rider-empty-state";
import { OrderDeliveryMapPanel } from "@/components/orders/order-delivery-map-panel";

type Offer = {
  offerId: string;
  expiresAt: string;
  orderNumber: number;
  landmark: string;
  addressLabel?: string | null;
  destLat: number;
  destLng: number;
  riderEarningSantim: number;
  paymentIntent: string;
  totalSantim: number;
};

export default function RiderOffersPage() {
  const [online, setOnline] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loaded, setLoaded] = useState(false);

  const syncPresence = useCallback(async (next: boolean) => {
    const presence = next ? "available" : "offline";
    const res = await fetch("/api/rider/presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ presence }),
    });
    if (res.ok) setOnline(next);
    else toast.error("Could not update status");
  }, []);

  const loadOffers = useCallback(() => {
    fetch("/api/rider/offers")
      .then((r) => r.json())
      .then((j) => {
        if (j.data?.offers) setOffers(j.data.offers as Offer[]);
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    loadOffers();
    const id = setInterval(loadOffers, 5000);
    return () => clearInterval(id);
  }, [loadOffers]);

  async function accept(id: string) {
    const res = await fetch(`/api/rider/offers/${id}/accept`, { method: "POST" });
    if (res.ok) {
      toast.success("Offer accepted");
      loadOffers();
    } else toast.error("Could not accept");
  }

  async function decline(id: string) {
    await fetch(`/api/rider/offers/${id}/decline`, { method: "POST" });
    loadOffers();
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 pb-24">
      <CustomerHeader
        title="Offers"
        hideBack
        right={
          <Button
            size="sm"
            variant={online ? "primary" : "outline"}
            onClick={() => void syncPresence(!online)}
          >
            {online ? "Available" : "Go online"}
          </Button>
        }
      />
      <div className="flex min-w-0 flex-col gap-4 px-4 pt-3">
        {!loaded ? (
          <p className="text-center text-sm text-text-muted">Loading offers…</p>
        ) : offers.length === 0 ? (
          !online ? (
            <RiderEmptyState
              icon={WifiOff}
              title="You’re offline"
              description="Tap Go online when you’re ready to deliver. New orders from the café will show up here as offers you can accept or decline."
            >
              <Button
                type="button"
                className="w-full"
                onClick={() => void syncPresence(true)}
              >
                Go online
              </Button>
            </RiderEmptyState>
          ) : (
            <RiderEmptyState
              icon={PackageOpen}
              title="No delivery offers yet"
              description="You’re available — nothing to accept right now. Keep this tab open; offers appear when staff dispatch a delivery to cafe bikers."
            >
              <div className="flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-border/70 bg-surface-2/80 px-3 py-2 text-xs text-text-muted">
                <Radio className="h-3.5 w-3.5 animate-pulse text-accent" aria-hidden />
                Listening for new offers…
              </div>
            </RiderEmptyState>
          )
        ) : (
          offers.map((o) => (
            <Card key={o.offerId} className="flex min-w-0 flex-col gap-2">
              <CardTitle>#{o.orderNumber}</CardTitle>
              <p className="text-sm text-text-muted">{o.landmark}</p>
              <OrderDeliveryMapPanel
                destLat={o.destLat}
                destLng={o.destLng}
                landmark={o.landmark}
                addressLabel={o.addressLabel}
                mapsLinkLabel="Navigate to customer"
              />
              <p className="text-sm">
                Earn {formatETB(o.riderEarningSantim)} · collect{" "}
                {formatETB(o.totalSantim)} ({o.paymentIntent})
              </p>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => void accept(o.offerId)}>
                  Accept
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => void decline(o.offerId)}
                >
                  Decline
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}