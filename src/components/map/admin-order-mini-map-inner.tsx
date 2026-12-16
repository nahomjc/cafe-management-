"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
} from "react-leaflet";
import { getMapAttribution, getMapTileUrl } from "@/lib/map/config";
import "leaflet/dist/leaflet.css";

function FitBounds({
  points,
}: {
  points: { lat: number; lng: number }[];
}) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0]!.lat, points[0]!.lng], 15, { animate: false });
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16, animate: false });
  }, [map, points]);
  return null;
}

const destIcon = L.divIcon({
  className: "admin-order-map-pin",
  html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:#f59e0b;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45)"></span>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const riderIcon = L.divIcon({
  className: "admin-order-map-pin",
  html: `<span style="display:block;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45)"></span>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

export default function AdminOrderMiniMapInner({
  destLat,
  destLng,
  riderLat,
  riderLng,
}: {
  destLat: number;
  destLng: number;
  riderLat?: number | null;
  riderLng?: number | null;
}) {
  const hasRider =
    riderLat != null &&
    riderLng != null &&
    Number.isFinite(riderLat) &&
    Number.isFinite(riderLng);
  const points = [{ lat: destLat, lng: destLng }];
  if (hasRider) points.push({ lat: riderLat!, lng: riderLng! });

  return (
    <MapContainer
      center={[destLat, destLng]}
      zoom={15}
      className="h-full w-full"
      scrollWheelZoom={false}
      dragging={false}
      doubleClickZoom={false}
      touchZoom={false}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer url={getMapTileUrl()} attribution={getMapAttribution()} />
      <FitBounds points={points} />
      <Marker position={[destLat, destLng]} icon={destIcon} />
      {hasRider ? (
        <Marker position={[riderLat!, riderLng!]} icon={riderIcon} />
      ) : null}
    </MapContainer>
  );
}