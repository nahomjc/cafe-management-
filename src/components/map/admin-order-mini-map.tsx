"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/ui/loading-skeletons";

const Inner = dynamic(() => import("./admin-order-mini-map-inner"), {
  ssr: false,
  loading: () => <MapSkeleton heightClass="h-full min-h-[140px]" className="rounded-none" />,
});

export function AdminOrderMiniMap({
  destLat,
  destLng,
  riderLat,
  riderLng,
  className,
}: {
  destLat: number;
  destLng: number;
  riderLat?: number | null;
  riderLng?: number | null;
  className?: string;
}) {
  return (
    <div
      className={className}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      role="presentation"
    >
      <Inner
        destLat={destLat}
        destLng={destLng}
        riderLat={riderLat}
        riderLng={riderLng}
      />
    </div>
  );
}