import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { riders } from "@/db/schema/delivery";
import {
  getStaffSession,
  requireStaffSession,
  type StaffSession,
} from "@/lib/auth/session";

export type RiderSession = {
  staff: StaffSession;
  rider: typeof riders.$inferSelect;
};

export async function getRiderSession(): Promise<RiderSession | null> {
  const staff = await getStaffSession();
  if (!staff || staff.role !== "rider") return null;
  const [rider] = await getDb()
    .select()
    .from(riders)
    .where(eq(riders.userId, staff.userId))
    .limit(1);
  if (!rider || !rider.isActive) return null;
  return { staff, rider };
}

export async function requireRiderSession(
  redirectTo = "/login?callbackUrl=/rider",
): Promise<RiderSession> {
  const staff = await requireStaffSession();
  if (staff.role !== "rider") redirect("/admin");
  const [rider] = await getDb()
    .select()
    .from(riders)
    .where(eq(riders.userId, staff.userId))
    .limit(1);
  if (!rider || !rider.isActive) redirect(redirectTo);
  return { staff, rider };
}