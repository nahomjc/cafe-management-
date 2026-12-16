"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckoutPinMap } from "@/components/map/checkout-pin-map";
import { CustomerHeader } from "@/components/customer/customer-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerSession } from "@/features/customer/use-customer-session";
import { ProfileAvatarUpload } from "@/components/profile/profile-avatar-upload";

import {
  CAFE_ORIGIN_LAT,
  CAFE_ORIGIN_LNG,
} from "@/lib/geo/cafe-origin";

const DEFAULT_LAT = CAFE_ORIGIN_LAT;
const DEFAULT_LNG = CAFE_ORIGIN_LNG;

export function ProfileForm() {
  const { customer, loading, setCustomer, refresh } = useCustomerSession();
  const [name, setName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error("Location is not supported on this device.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLocating(false);
        toast.success("Pin moved to your current location");
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error("Allow location access in your browser to use this.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          toast.error("Could not read your location. Try again or set the pin manually.");
        } else {
          toast.error("Location request timed out. Try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  }

  useEffect(() => {
    if (loading) return;
    if (!customer) {
      setProfileLoading(false);
      return;
    }
    let active = true;
    void fetch("/api/customer/profile")
      .then((r) => r.json())
      .then((j) => {
        if (!active || !j.data) return;
        setName(j.data.customer?.name ?? customer.name);
        setAvatarUrl(j.data.customer?.avatarUrl ?? customer.avatarUrl ?? null);
        const addr = j.data.address;
        if (addr?.landmarkNote) setLandmark(addr.landmarkNote);
        if (addr?.lat && addr?.lng) {
          const la = Number(addr.lat);
          const lo = Number(addr.lng);
          if (Number.isFinite(la) && Number.isFinite(lo)) {
            setLat(la);
            setLng(lo);
          }
        }
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, [customer, loading]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    setSaving(true);
    const res = await fetch("/api/customer/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        landmarkNote: landmark,
        lat,
        lng,
      }),
    });
    const j = await res.json();
    setSaving(false);
    if (res.ok && j.data?.customer) {
      setCustomer(j.data.customer);
      void refresh();
      toast.success("Profile saved");
    } else {
      toast.error(j.error?.message ?? "Could not save");
    }
  }

  if (loading || profileLoading) {
    return (
      <div className="flex flex-col">
        <CustomerHeader title="Profile" backHref="/" />
        <div className="space-y-3 px-4 py-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-48 w-full rounded-[var(--radius-lg)]" />
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col">
        <CustomerHeader title="Profile" backHref="/" />
        <div className="flex flex-col gap-4 px-4 py-6">
          <p className="text-sm text-text-muted">
            Sign in to edit your name and saved delivery location.
          </p>
          <Button asChild>
            <Link href="/orders">Sign in on Orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col">
      <CustomerHeader title="Edit profile" backHref="/" />
      <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-5 px-4 py-5">
        <ProfileAvatarUpload
          name={name || customer.name}
          avatarUrl={avatarUrl ?? customer.avatarUrl}
          uploadUrl="/api/customer/profile/avatar"
          onUpdated={(url) => {
            setAvatarUrl(url);
            if (customer) {
              setCustomer({ ...customer, avatarUrl: url });
            }
          }}
        />
        <label className="text-sm">
          <span className="text-text-muted">Display name</span>
          <Input
            className="mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-text-muted">Phone</span>
          <Input className="mt-1" value={customer.phone} disabled />
        </label>

        <div className="text-sm">
          <p className="font-medium text-text">Delivery location</p>
          <p className="mt-1 text-xs text-text-muted">
            Tap the map, drag the pin, or use your phone&apos;s GPS below.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            loading={locating}
            loadingSkeletonClassName="w-36"
            onClick={useCurrentLocation}
          >
            <LocateFixed className="mr-2 h-4 w-4" />
            Use current location
          </Button>
          <div className="mt-3 overflow-hidden rounded-[var(--radius-lg)] border border-border">
            <CheckoutPinMap lat={lat} lng={lng} onPick={(a, b) => {
              setLat(a);
              setLng(b);
            }} />
          </div>
          <Input
            className="mt-3"
            placeholder="Landmark / building / gate notes"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
          />
          <p className="mt-1 text-[10px] text-text-subtle">
            {lat.toFixed(5)}, {lng.toFixed(5)}
          </p>
        </div>

        <Button type="submit" size="lg" loading={saving} loadingSkeletonClassName="w-24">
          Save profile
        </Button>
      </form>
    </div>
  );
}