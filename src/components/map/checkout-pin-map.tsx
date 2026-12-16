"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/ui/loading-skeletons";

const Inner = dynamic(() => import("./checkout-pin-map-inner"), {
  ssr: false,
  loading: () => <MapSkeleton heightClass="h-[200px]" className="rounded-[var(--radius-md)]" />,
});

export function CheckoutPinMap(props: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  return <Inner {...props} />;
}