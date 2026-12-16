"use client";

import { Card, CardTitle } from "@/components/ui/card";
import { ProfileAvatarUpload } from "@/components/profile/profile-avatar-upload";
import { getClientEnv } from "@/lib/env";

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

  return (
    <div className="flex flex-col gap-4 px-4 pb-24">
      <Card className="p-5">
        <ProfileAvatarUpload
          name={name}
          avatarUrl={avatarUrl}
          uploadUrl="/api/rider/profile/avatar"
        />
        <CardTitle className="mt-4 text-center">{name}</CardTitle>
        <p className="mt-1 text-center text-sm capitalize text-text-muted">
          {presence.replaceAll("_", " ")}
        </p>
      </Card>
      <Card>
        <CardTitle>Traccar Client</CardTitle>
        <p className="mt-2 text-sm text-text-muted">
          Device identifier: your Traccar token (ask admin to view).
        </p>
        <p className="mt-2 break-all text-xs text-text-subtle">
          Server URL: {appUrl}/api/traccar
        </p>
      </Card>
    </div>
  );
}