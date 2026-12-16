import { getRiderSession } from "@/lib/auth/rider-session";
import { CustomerHeader } from "@/components/customer/customer-header";
import { RiderProfileClient } from "@/features/rider/rider-profile-client";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

export default async function RiderProfilePage() {
  const { rider } = (await getRiderSession())!;

  return (
    <div className="flex min-w-0 flex-col">
      <CustomerHeader title="Profile" backHref="/rider" />
      <RiderProfileClient
        name={rider.name}
        presence={rider.presence}
        avatarUrl={publicAssetUrl(rider.avatarKey)}
      />
    </div>
  );
}