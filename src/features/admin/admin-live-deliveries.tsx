"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { MapSkeleton } from "@/components/ui/loading-skeletons";

const DeliveryTrackMap = dynamic(
  () =>
    import("@/components/map/delivery-track-map").then((m) => m.DeliveryTrackMap),
  { ssr: false, loading: () => <MapSkeleton className="mt-2" /> },
);

type LiveRow = {
  id: string;
  status: string;
  orderNumber: number;
  landmark: string;
  destLat: number;
  destLng: number;
  riderName: string | null;
  rider: { lat: number; lng: number } | null;
};

export function AdminLiveDeliveries() {
  const [rows, setRows] = useState<LiveRow[]>([]);

  useEffect(() => {
    const load = () => {
      void fetch("/api/admin/deliveries/live", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => {
          if (j.deliveries) setRows(j.deliveries as LiveRow[]);
        });
    };
    load();
    const id = window.setInterval(load, 8000);
    return () => window.clearInterval(id);
  }, []);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-text-muted">No active deliveries right now.</p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {rows.map((r) => (
        <Card key={r.id}>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>#{r.orderNumber}</CardTitle>
            <Badge tone="muted">{r.status}</Badge>
          </div>
          <p className="text-sm text-text-muted">{r.landmark}</p>
          <p className="text-sm">Rider: {r.riderName ?? "—"}</p>
          <div className="mt-2">
            <DeliveryTrackMap
              dest={{ lat: r.destLat, lng: r.destLng, landmark: r.landmark }}
              rider={r.rider}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}