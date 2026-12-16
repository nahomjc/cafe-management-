"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
} from "react-leaflet";
import { getMapAttribution, getMapTileUrl } from "@/lib/map/config";
import "leaflet/dist/leaflet.css";

const destIcon = L.divIcon({
  className: "",
  html: '<div style="width:14px;height:14px;border-radius:50%;background:#f59e0b;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const riderIcon = L.divIcon({
  className: "",
  html: '<div style="width:16px;height:16px;border-radius:50%;background:#22c55e;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transition:transform .6s ease"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitBounds({
  dest,
  rider,
}: {
  dest: { lat: number; lng: number };
  rider?: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    const points: L.LatLngExpression[] = [[dest.lat, dest.lng]];
    if (rider) points.push([rider.lat, rider.lng]);
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 });
    once.current = true;
  }, [map, dest, rider]);
  return null;
}

export default function DeliveryTrackMapInner({
  dest,
  rider,
  className,
}: {
  dest: { lat: number; lng: number; landmark?: string };
  rider?: {
    lat: number;
    lng: number;
    heading?: number | null;
  } | null;
  className?: string;
}) {
  const center = useMemo(
    () =>
      [dest.lat, dest.lng] as L.LatLngExpression,
    [dest.lat, dest.lng],
  );

  const fullHeight = className?.includes("h-full");
  return (
    <div
      className={className}
      style={
        fullHeight
          ? { height: "100%", overflow: "hidden" }
          : { height: 220, borderRadius: "var(--radius-lg)", overflow: "hidden" }
      }
    >
      <MapContainer
        center={center}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer url={getMapTileUrl()} attribution={getMapAttribution()} />
        <FitBounds dest={dest} rider={rider} />
        <Marker position={[dest.lat, dest.lng]} icon={destIcon} />
        {rider ? (
          <Marker position={[rider.lat, rider.lng]} icon={riderIcon} />
        ) : null}
      </MapContainer>
    </div>
  );
}