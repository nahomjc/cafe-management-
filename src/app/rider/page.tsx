"use client";

import { useCallback, useEffect, useState } from "react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CustomerHeader } from "@/components/customer/customer-header";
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
      });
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
    <div className="flex flex-col gap-4">
      <CustomerHeader
        title="Offers"
        backHref="/login"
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
      <div className="flex flex-col gap-4 px-4 pb-4">
      {offers.length === 0 ? (
        <p className="text-text-muted">No open offers. Stay available to receive one.</p>
      ) : (
        offers.map((o) => (
          <Card key={o.offerId} className="flex flex-col gap-2">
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