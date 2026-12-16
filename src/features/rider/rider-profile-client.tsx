"use client";

import Link from "next/link";
import { MapPin, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { ProfileAvatarUpload } from "@/components/profile/profile-avatar-upload";
import { getClientEnv } from "@/lib/env";

function presenceTone(presence: string) {
  if (presence === "available") return "success" as const;
  if (presence === "on_delivery") return "preparing" as const;
  return "muted" as const;
}

export function RiderProfileClient({
  name,
  presence,
  avatarUrl,
}: {
  name: string;
  presence: string;
  avatarUrl: string | null;
}) {
  const appUrl = getClientEnv().NEXT_PUBLIC_APP_URL;
  const presenceLabel = presence.replaceAll("_", " ");

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 px-4 pb-24 pt-3">
      <Card className="w-full min-w-0 overflow-hidden p-4 sm:p-5">
        <ProfileAvatarUpload
          name={name}
          avatarUrl={avatarUrl}
          uploadUrl="/api/rider/profile/avatar"
          size="lg"
          layout="center"
          className="w-full"
        />
        <div className="mt-5 flex flex-col items-center gap-2 border-t border-border/60 pt-4">
          <CardTitle className="text-center text-xl">{name}</CardTitle>
          <Badge tone={presenceTone(presence)} className="capitalize">
            {presenceLabel}
          </Badge>
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-4 w-full" asChild>
          <Link href="/rider/earnings">
            <Wallet className="mr-2 size-4" aria-hidden />
            View wallet & earnings
          </Link>
        </Button>
      </Card>

      <Card className="w-full min-w-0 overflow-hidden p-4 sm:p-5">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2">
          <MapPin className="h-5 w-5 text-accent" aria-hidden />
        </span>
        <CardTitle className="mt-2">Traccar GPS (optional)</CardTitle>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Install Traccar Client on your phone so dispatch can see your location during
          active deliveries. Ask admin for your device token.
        </p>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">
              Server URL
            </dt>
            <dd className="mt-1 break-all rounded-[var(--radius-md)] bg-surface-2 px-3 py-2 font-mono text-xs text-text">
              {appUrl}/api/traccar
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}