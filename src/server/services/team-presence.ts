import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import { riders } from "@/db/schema/delivery";
import { getSetting } from "@/lib/settings/get-setting";
import { staffLastSeenFresh } from "@/lib/staff/online";
import { riderLastSeenFresh } from "@/lib/riders/online";
import type {
  RiderPresenceRow,
  StaffPresenceRow,
  TeamPresenceSnapshot,
} from "@/lib/team-presence-types";

export type {
  RiderPresenceRow,
  StaffPresenceRow,
  TeamPresenceSnapshot,
} from "@/lib/team-presence-types";

export async function touchStaffPresence(userId: string) {
  const db = getDb();
  await db
    .update(users)
    .set({ lastSeenAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function getTeamPresenceSnapshot(): Promise<TeamPresenceSnapshot> {
  const staffStaleMinutes = await getSetting("staff_stale_minutes");
  const riderStaleMinutes = await getSetting("rider_stale_minutes");
  const now = Date.now();
  const db = getDb();

  const staffRows = await db
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      lastSeenAt: users.lastSeenAt,
      isActive: users.isActive,
    })
    .from(users)
    .where(eq(users.isActive, true));

  const staff: StaffPresenceRow[] = staffRows
    .filter((r) => r.role !== "rider")
    .map((r) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      online: staffLastSeenFresh(r.lastSeenAt, staffStaleMinutes, now),
      lastSeenAt: r.lastSeenAt?.toISOString() ?? null,
    }))
    .sort((a, b) => {
      const order = ["owner", "cashier", "kitchen"];
      return order.indexOf(a.role) - order.indexOf(b.role);
    });

  const riderRows = await db
    .select({
      id: riders.id,
      name: riders.name,
      type: riders.type,
      presence: riders.presence,
      lastSeenAt: riders.lastSeenAt,
      isActive: riders.isActive,
    })
    .from(riders)
    .where(eq(riders.isActive, true));

  const ridersList: RiderPresenceRow[] = riderRows
    .map((r) => {
      const seenFresh = riderLastSeenFresh(
        r.lastSeenAt,
        riderStaleMinutes,
        now,
      );
      const dispatchReady =
        r.presence === "available" && seenFresh;
      const online =
        r.presence !== "offline" && seenFresh;
      return {
        id: r.id,
        name: r.name,
        type: r.type,
        presence: r.presence,
        online,
        dispatchReady,
        lastSeenAt: r.lastSeenAt?.toISOString() ?? null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    staffStaleMinutes,
    riderStaleMinutes,
    updatedAt: new Date().toISOString(),
    staff,
    riders: ridersList,
    summary: {
      staffOnline: staff.filter((s) => s.online).length,
      staffTotal: staff.length,
      ridersOnline: ridersList.filter((r) => r.dispatchReady).length,
      ridersTotal: ridersList.length,
    },
  };
}