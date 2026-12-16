"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/ui/loading-skeletons";

const Inner = dynamic(() => import("./delivery-track-map-inner"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export function DeliveryTrackMap(props: {
  dest: { lat: number; lng: number; landmark?: string };
  rider?: {
    lat: number;
    lng: number;
    heading?: number | null;
  } | null;
  className?: string;
}) {
  return <Inner {...props} />;
}