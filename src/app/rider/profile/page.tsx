import { getRiderSession } from "@/lib/auth/rider-session";
import { Card, CardTitle } from "@/components/ui/card";
import { CustomerHeader } from "@/components/customer/customer-header";
import { getClientEnv } from "@/lib/env";

export default async function RiderProfilePage() {
  const { rider } = (await getRiderSession())!;
  const appUrl = getClientEnv().NEXT_PUBLIC_APP_URL;

  return (
    <div className="flex flex-col gap-4">
      <CustomerHeader title="Profile" backHref="/rider" />
      <div className="flex flex-col gap-4 px-4 pb-4">
      <Card>
        <CardTitle>{rider.name}</CardTitle>
        <p className="mt-2 text-sm text-text-muted">Status: {rider.presence}</p>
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
    </div>
  );
}