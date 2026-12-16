"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Bike, MapPin, Navigation } from "lucide-react";
import { MapSkeleton } from "@/components/ui/loading-skeletons";

const DeliveryTrackMap = dynamic(
  () =>
    import("@/components/map/delivery-track-map").then((m) => m.DeliveryTrackMap),
  { ssr: false, loading: () => <MapSkeleton className="mt-2" /> },
);

export type OrderDeliveryMapRider = {
  name: string;
  phone?: string | null;
  lat: number | null;
  lng: number | null;
  bikeLabel?: string | null;
  bikeIdentifier?: string | null;
};

export function OrderDeliveryMapPanel({
  destLat,
  destLng,
  landmark,
  addressLabel,
  rider,
  mapsLinkLabel = "Open in Google Maps",
}: {
  destLat: number;
  destLng: number;
  landmark: string;
  addressLabel?: string | null;
  rider?: OrderDeliveryMapRider | null;
  mapsLinkLabel?: string;
}) {
  const riderPos =
    rider?.lat != null && rider?.lng != null
      ? { lat: rider.lat, lng: rider.lng }
      : null;

  const mapsUrl = `https://www.google.com/maps?q=${destLat},${destLng}`;

  return (
    <section className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-border bg-surface/50 p-3">
      <div className="flex items-start gap-2 text-sm">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
        <div>
          <p className="font-medium">Delivery address</p>
          <p className="text-text-muted">{landmark}</p>
          {addressLabel ? (
            <p className="text-xs text-text-subtle">{addressLabel}</p>
          ) : null}
        </div>
      </div>

      {rider ? (
        <div className="flex items-start gap-2 text-sm">
          <Bike className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
          <div>
            <p className="font-medium">Rider / bike</p>
            <p className="text-text-muted">
              {rider.name}
              {rider.phone ? ` · ${rider.phone}` : ""}
            </p>
            {(rider.bikeLabel || rider.bikeIdentifier) && (
              <p className="text-xs text-text-subtle">
                {[rider.bikeLabel, rider.bikeIdentifier && `ID ${rider.bikeIdentifier}`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {!riderPos ? (
              <p className="text-xs text-text-subtle">Live GPS not available yet</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <DeliveryTrackMap
        dest={{ lat: destLat, lng: destLng, landmark }}
        rider={riderPos}
        className="mt-1"
      />

      <Link
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
      >
        <Navigation className="h-3.5 w-3.5" aria-hidden />
        {mapsLinkLabel}
      </Link>
    </section>
  );
}