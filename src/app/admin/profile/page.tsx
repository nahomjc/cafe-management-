import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import { AdminPage } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { AdminProfilePanel } from "@/features/staff/admin-profile-panel";
import { requireStaffSession } from "@/lib/auth/session";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

export default async function AdminProfilePage() {
  const staff = await requireStaffSession();
  const [row] = await getDb()
    .select({
      avatarKey: users.avatarKey,
      lastSeenAt: users.lastSeenAt,
    })
    .from(users)
    .where(eq(users.id, staff.userId))
    .limit(1);

  return (
    <AdminPage
      title="My profile"
      description="Update your photo and review how you appear to the team in admin and on shift."
      className="max-w-5xl"
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href="/admin" className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </Button>
      }
    >
      <AdminProfilePanel
        name={staff.name}
        username={staff.username}
        role={staff.role}
        avatarUrl={publicAssetUrl(row?.avatarKey)}
        lastSeenAt={row?.lastSeenAt?.toISOString() ?? null}
        mustChangePassword={staff.mustChangePassword}
      />
    </AdminPage>
  );
}