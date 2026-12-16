import "server-only";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import {
  canAccessAdminPath,
  staffHomePath,
  type StaffRole,
} from "@/lib/auth/permissions";
import { usernameFromStaffEmail } from "@/lib/auth/staff-email";

export type StaffSession = {
  userId: string;
  username: string;
  name: string;
  role: StaffRole;
  mustChangePassword: boolean;
};

export async function getStaffSession(): Promise<StaffSession | null> {
  const session = await getAuth().api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.email) return null;

  const username = usernameFromStaffEmail(session.user.email);
  if (!username) return null;

  const db = getDb();
  const [row] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      isActive: users.isActive,
      mustChangePassword: users.mustChangePassword,
    })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (!row || !row.isActive) return null;

  return {
    userId: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    mustChangePassword: row.mustChangePassword,
  };
}

export async function requireStaffSession(): Promise<StaffSession> {
  const staff = await getStaffSession();
  if (!staff) redirect("/login");
  return staff;
}

export async function requireRole(
  allowed: StaffRole[],
  pathname?: string,
): Promise<StaffSession> {
  const staff = await requireStaffSession();
  if (pathname && !canAccessAdminPath(pathname, staff.role)) {
    redirect(staffHomePath(staff.role));
  }
  if (!allowed.includes(staff.role)) {
    redirect(staffHomePath(staff.role));
  }
  return staff;
}