"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatETB } from "@/lib/money";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { DeliveryTrackMap } from "@/components/map/delivery-track-map";
import { CustomerHeader } from "@/components/customer/customer-header";
import { TrackPageSkeleton } from "@/components/ui/loading-skeletons";
import { toast } from "sonner";

type TrackData = {
  orderNumber: number;
  status: string;
  type: string;
  totalSantim: number;
  etaMinutes: number;
  history: { toStatus: string; createdAt: string }[];
  rider?: {
    name: string;
    phone: string | null;
    lat?: number;
    lng?: number;
    heading?: number | null;
  } | null;
  dest?: {
    lat: number;
    lng: number;
    landmark: string;
  } | null;
};

export default function TrackPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [data, setData] = useState<TrackData | null>(null);
  const [stars, setStars] = useState(5);
  const [rated, setRated] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      fetch(`/api/track/${token}`)
        .then((r) => r.json())
        .then((j) => {
          if (active && j.data) setData(j.data as TrackData);
        });
    };
    load();
    const ms = data?.status === "out_for_delivery" ? 5000 : 8000;
    const id = setInterval(load, ms);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [token, data?.status]);

  async function cancel() {
    const res = await fetch(`/api/track/${token}/cancel`, { method: "POST" });
    if (res.ok) toast.success("Order cancelled");
    else toast.error("Cannot cancel now");
  }

  async function submitRating() {
    const res = await fetch(`/api/track/${token}/rating`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    if (res.ok) {
      setRated(true);
      toast.success("Thanks for your rating!");
    } else toast.error("Could not submit rating");
  }

  if (!data) {
    return <TrackPageSkeleton />;
  }

  const showMap = data.type === "delivery" && data.dest;
  const delivered = data.status === "completed";
  const liveDelivery = data.status === "out_for_delivery";

  if (delivered && !rated) {
    return (
      <div className="flex min-h-[calc(100dvh-5rem)] flex-col px-4 py-8">
        <h1 className="text-center font-[family-name:var(--font-heading)] text-2xl font-bold">
          Delivered!
        </h1>
        <p className="mt-2 text-center text-text-muted">
          Order #{data.orderNumber} · {formatETB(data.totalSantim)}
        </p>
        <div className="mx-auto mt-10 flex flex-col items-center">
          <p className="mb-4 font-medium">Rate your order</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`text-4xl transition-transform ${n <= stars ? "scale-110 text-accent" : "text-border"}`}
                onClick={() => setStars(n)}
              >
                ★
              </button>
            ))}
          </div>
          <Button className="mt-8 w-full max-w-xs" size="lg" onClick={() => void submitRating()}>
            Submit rating
          </Button>
        </div>
        <Button asChild variant="ghost" className="mt-auto">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col">
      <CustomerHeader title={`Order #${data.orderNumber}`} backHref="/orders" />
      {showMap ? (
        <div className="relative mx-4 h-[min(48vh,380px)] overflow-hidden rounded-[var(--radius-lg)] border border-border">
          <DeliveryTrackMap
            className="h-full w-full"
            dest={data.dest!}
            rider={
              data.rider?.lat != null && data.rider?.lng != null
                ? {
                    lat: data.rider.lat,
                    lng: data.rider.lng,
                    heading: data.rider.heading,
                  }
                : null
            }
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-4 px-4 py-4">
        {!showMap ? (
          <p className="text-sm capitalize text-text-muted">
            {data.status.replace(/_/g, " ")}
          </p>
        ) : null}

        {data.rider?.name && (liveDelivery || showMap) ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-lg">
            <p className="text-xs uppercase tracking-wide text-text-subtle">Your rider</p>
            <p className="mt-1 text-lg font-semibold">{data.rider.name}</p>
            <p className="text-sm text-accent">
              ETA about {data.etaMinutes} min
            </p>
            {data.rider.phone ? (
              <Button asChild className="mt-4 w-full" size="lg">
                <a href={`tel:${data.rider.phone}`}>
                  <Phone className="mr-2 h-5 w-5" />
                  Call rider
                </a>
              </Button>
            ) : null}
            {data.dest?.landmark ? (
              <p className="mt-2 text-xs text-text-muted">{data.dest.landmark}</p>
            ) : null}
          </div>
        ) : null}

        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4">
          <OrderStatusTimeline
            status={data.status}
            history={data.history}
            isDelivery={data.type === "delivery"}
          />
        </div>

        {data.status === "pending" ? (
          <Button variant="outline" onClick={() => void cancel()}>
            Cancel order
          </Button>
        ) : null}
      </div>
    </div>
  );
}