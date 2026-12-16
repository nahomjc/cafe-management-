"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { getMapAttribution, getMapTileUrl } from "@/lib/map/config";
import "leaflet/dist/leaflet.css";

function PinHandler({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);
  return null;
}

const pinIcon = L.divIcon({
  className: "checkout-pin-marker",
  html: `<div class="checkout-pin-marker__wrap" aria-hidden="true">
    <span class="checkout-pin-marker__ring"></span>
    <span class="checkout-pin-marker__ring checkout-pin-marker__ring--delay"></span>
    <span class="checkout-pin-marker__pin"></span>
  </div>`,
  iconSize: [56, 56],
  iconAnchor: [28, 46],
});

export default function CheckoutPinMapInner({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <div
      style={{ height: 200, borderRadius: "var(--radius-md)", overflow: "hidden" }}
    >
      <MapContainer
        center={[lat, lng]}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url={getMapTileUrl()} attribution={getMapAttribution()} />
        <PinHandler onPick={onPick} />
        <Recenter lat={lat} lng={lng} />
        <Circle
          center={[lat, lng]}
          radius={55}
          pathOptions={{
            color: "#f59e0b",
            fillColor: "#f59e0b",
            fillOpacity: 0.12,
            weight: 2,
            opacity: 0.45,
            className: "checkout-pin-halo",
          }}
        />
        <Circle
          center={[lat, lng]}
          radius={22}
          pathOptions={{
            color: "#f59e0b",
            fillColor: "#fbbf24",
            fillOpacity: 0.22,
            weight: 1,
            opacity: 0.65,
          }}
        />
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          zIndexOffset={1000}
          eventHandlers={{
            dragend: (e) => {
              const { lat: la, lng: lo } = e.target.getLatLng();
              onPick(la, lo);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}