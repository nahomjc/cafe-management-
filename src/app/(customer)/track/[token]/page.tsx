"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  TrackOrderScreen,
  type TrackOrderData,
} from "@/features/track/track-order-screen";

export default function TrackPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [data, setData] = useState<TrackOrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [stars, setStars] = useState(5);
  const [rated, setRated] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      fetch(`/api/track/${token}`)
        .then((r) => {
          if (!r.ok) {
            if (active && r.status === 404) setNotFound(true);
            return null;
          }
          return r.json();
        })
        .then((j) => {
          if (!active) return;
          if (j?.data) {
            setData(j.data as TrackOrderData);
            setNotFound(false);
          }
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    };
    load();
    const ms =
      data?.status === "out_for_delivery"
        ? 5000
        : data?.status === "completed"
          ? 30_000
          : 8000;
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

  return (
    <TrackOrderScreen
      data={data}
      loading={loading}
      notFound={notFound}
      stars={stars}
      setStars={setStars}
      rated={rated}
      onCancel={cancel}
      onSubmitRating={submitRating}
    />
  );
}