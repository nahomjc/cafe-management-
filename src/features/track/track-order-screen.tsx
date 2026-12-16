"use client";

import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Navigation,
  Package,
  Phone,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { formatETB } from "@/lib/money";
import {
  trackStatusBadgeLabel,
  trackStatusPresentation,
} from "@/lib/orders/track-copy";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { DeliveryTrackMap } from "@/components/map/delivery-track-map";
import { CustomerHeader } from "@/components/customer/customer-header";
import { TrackPageSkeleton } from "@/components/ui/loading-skeletons";
import { cn } from "@/lib/utils";

export type TrackOrderData = {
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

function riderInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function TrackRatingScreen({
  data,
  stars,
  setStars,
  onSubmit,
  onDone,
}: {
  data: TrackOrderData;
  stars: number;
  setStars: (n: number) => void;
  onSubmit: () => void;
  onDone?: boolean;
}) {
  if (onDone) {
    return (
      <div className="flex min-h-[calc(100dvh-5rem)] flex-col px-4 pb-8 pt-6">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-9" strokeWidth={2} />
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight">
            Thanks for your feedback
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Order #{data.orderNumber} · {formatETB(data.totalSantim)}
          </p>
          <Button asChild className="mt-10 w-full max-w-xs" size="lg">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col px-4 pb-8 pt-6">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Package className="size-8" strokeWidth={2} />
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight">
            Delivered
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Order #{data.orderNumber} · {formatETB(data.totalSantim)}
          </p>
        </div>

        <Card className="mt-10 border-accent/15 bg-gradient-to-b from-surface to-surface-2/80">
          <CardTitle className="text-center text-base">How was your order?</CardTitle>
          <p className="mt-1 text-center text-sm text-text-muted">
            Tap a star to rate
          </p>
          <div className="mt-6 flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className="rounded-lg p-2 transition-transform hover:scale-105 active:scale-95"
                onClick={() => setStars(n)}
              >
                <Star
                  className={cn(
                    "size-9 transition-colors",
                    n <= stars
                      ? "fill-accent text-accent"
                      : "text-border-strong",
                  )}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>
          <Button
            className="mt-8 w-full"
            size="lg"
            onClick={() => void onSubmit()}
          >
            Submit rating
          </Button>
        </Card>

        <Button asChild variant="ghost" className="mt-4 w-full">
          <Link href="/">Skip for now</Link>
        </Button>
      </div>
    </div>
  );
}

export function TrackOrderScreen({
  data,
  loading,
  notFound,
  stars,
  setStars,
  rated,
  onCancel,
  onSubmitRating,
}: {
  data: TrackOrderData | null;
  loading: boolean;
  notFound: boolean;
  stars: number;
  setStars: (n: number) => void;
  rated: boolean;
  onCancel: () => void;
  onSubmitRating: () => void;
}) {
  if (loading && !data) {
    return <TrackPageSkeleton />;
  }

  if (notFound || !data) {
    return (
      <div className="flex min-h-[calc(100dvh-5rem)] flex-col">
        <CustomerHeader title="Track order" backHref="/orders" />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Link not found
          </p>
          <p className="mt-2 max-w-sm text-sm text-text-muted">
            This tracking link may have expired or the order number is incorrect.
          </p>
          <Button asChild className="mt-8" variant="outline">
            <Link href="/orders">Your orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isDelivery = data.type === "delivery";
  const showMap = isDelivery && data.dest;
  const delivered = data.status === "completed";
  const liveDelivery = data.status === "out_for_delivery";
  const presentation = trackStatusPresentation(data.status, isDelivery);
  const riderOnMap =
    data.rider?.lat != null && data.rider?.lng != null ? data.rider : null;

  if (delivered && !rated) {
    return (
      <TrackRatingScreen
        data={data}
        stars={stars}
        setStars={setStars}
        onSubmit={onSubmitRating}
      />
    );
  }

  if (delivered && rated) {
    return (
      <TrackRatingScreen
        data={data}
        stars={stars}
        setStars={setStars}
        onSubmit={onSubmitRating}
        onDone
      />
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col pb-6 lg:mx-auto lg:min-h-0 lg:max-w-3xl lg:pb-10">
      <CustomerHeader
        title={`Order #${data.orderNumber}`}
        backHref="/orders"
        right={
          <Badge tone={presentation.tone} className="capitalize">
            {trackStatusBadgeLabel(data.status)}
          </Badge>
        }
      />

      {showMap && data.dest ? (
        <section className="relative mx-auto w-full px-4 pt-3 lg:px-0">
          <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border/80 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
            <DeliveryTrackMap
              className="h-[min(42vh,340px)] w-full"
              dest={data.dest}
              rider={
                riderOnMap
                  ? {
                      lat: riderOnMap.lat!,
                      lng: riderOnMap.lng!,
                      heading: riderOnMap.heading,
                    }
                  : null
              }
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg via-bg/40 to-transparent"
              aria-hidden
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-bg/90 px-2.5 py-1 text-[11px] font-medium text-text-muted backdrop-blur-sm">
                <MapPin className="size-3.5 text-accent" aria-hidden />
                Delivery pin
              </span>
              {liveDelivery ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-bg/90 px-2.5 py-1 text-[11px] font-medium text-success backdrop-blur-sm">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
                    <span className="relative inline-flex size-2 rounded-full bg-success" />
                  </span>
                  Live tracking
                </span>
              ) : null}
            </div>
            {riderOnMap ? (
              <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-bg/90 px-2.5 py-1 text-[11px] font-medium text-text-muted backdrop-blur-sm">
                <Navigation className="size-3.5 text-success" aria-hidden />
                Rider on map
              </span>
            ) : null}
          </div>
        </section>
      ) : null}

      <main className="mx-auto flex w-full flex-1 flex-col gap-4 px-4 pt-4 lg:px-0">
        <Card className="border-border/80 bg-gradient-to-br from-surface via-surface to-surface-2/60">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-subtle">
                {isDelivery ? "Delivery" : "Pickup"}
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-text">
                {presentation.headline}
              </h2>
              <p className="mt-1 text-sm text-text-muted">{presentation.subtitle}</p>
            </div>
            {isDelivery && data.status !== "cancelled" && data.status !== "rejected" ? (
              <div className="shrink-0 rounded-[var(--radius-md)] bg-accent-soft px-3 py-2 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-accent">
                  ETA
                </p>
                <p className="font-[family-name:var(--font-heading)] text-lg font-bold tabular-nums text-accent">
                  ~{data.etaMinutes}
                  <span className="text-sm font-semibold">m</span>
                </p>
              </div>
            ) : null}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-4 text-sm">
            <div>
              <dt className="text-text-subtle">Total</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">
                {formatETB(data.totalSantim)}
              </dd>
            </div>
            <div>
              <dt className="text-text-subtle">Order</dt>
              <dd className="mt-0.5 font-semibold">#{data.orderNumber}</dd>
            </div>
          </dl>
        </Card>

        {data.rider?.name && (liveDelivery || showMap) ? (
          <Card className="overflow-hidden p-0">
            <div className="flex gap-4 p-4">
              <div
                className="flex size-14 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent-soft font-[family-name:var(--font-heading)] text-lg font-bold text-accent"
                aria-hidden
              >
                {riderInitials(data.rider.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-subtle">
                  Your rider
                </p>
                <p className="mt-0.5 truncate text-lg font-semibold">{data.rider.name}</p>
                {data.dest?.landmark ? (
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-text-muted">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-text-subtle" />
                    <span className="line-clamp-2">{data.dest.landmark}</span>
                  </p>
                ) : null}
              </div>
            </div>
            {data.rider.phone ? (
              <div className="border-t border-border/60 bg-surface-2/30 p-4">
                <Button asChild className="w-full" size="lg">
                  <a href={`tel:${data.rider.phone}`}>
                    <Phone className="size-5" aria-hidden />
                    Call rider
                  </a>
                </Button>
              </div>
            ) : null}
          </Card>
        ) : null}

        <Card>
          <CardTitle className="text-base">Order progress</CardTitle>
          <p className="mt-1 text-sm text-text-muted">
            Updates refresh automatically
          </p>
          <div className="mt-4">
            <OrderStatusTimeline
              variant="track"
              status={data.status}
              history={data.history}
              isDelivery={isDelivery}
            />
          </div>
        </Card>

        {data.status === "pending" ? (
          <Button variant="outline" className="w-full" onClick={() => void onCancel()}>
            Cancel order
          </Button>
        ) : null}

        <p className="text-center text-xs text-text-subtle">
          Questions? Call the cafe from your order confirmation SMS.
        </p>
      </main>
    </div>
  );
}