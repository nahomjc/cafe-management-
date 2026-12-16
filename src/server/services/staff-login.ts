import "server-only";

import { eq, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema/identity";
import {
  staffEmailFromUsername,
  usernameFromStaffEmail,
} from "@/lib/auth/staff-email";
import { normalizeStaffPhone } from "@/lib/staff/invite-credentials";

/** Build phone digit variants (0…, 251…, bare) for lookup. */
function phoneLookupVariants(raw: string): string[] {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 9) return [];
  const out = new Set<string>([digits]);
  if (digits.startsWith("0") && digits.length >= 10) {
    out.add(digits.slice(1));
    out.add(`251${digits.slice(1)}`);
  }
  if (digits.startsWith("251") && digits.length >= 12) {
    out.add(`0${digits.slice(3)}`);
    out.add(digits.slice(3));
  }
  if (digits.length === 9) {
    out.add(`0${digits}`);
    out.add(`251${digits}`);
  }
  return [...out];
}

/**
 * Maps staff sign-in field (username, staff email, or phone) to Better Auth email.
 */
export async function resolveStaffLoginEmail(
  identifier: string,
): Promise<string | null> {
  const trimmed = identifier.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (usernameFromStaffEmail(lower)) return lower;

  if (/^[a-z][a-z0-9_]{2,31}$/.test(lower)) {
    return staffEmailFromUsername(lower);
  }

  const phone = normalizeStaffPhone(trimmed);
  const variants = phone ? phoneLookupVariants(phone) : phoneLookupVariants(trimmed);
  if (variants.length > 0) {
    const db = getDb();
    const [row] = await db
      .select({ username: users.username, isActive: users.isActive })
      .from(users)
      .where(or(...variants.map((p) => eq(users.phone, p))))
      .limit(1);
    if (row?.isActive) {
      return staffEmailFromUsername(row.username);
    }
  }

  return staffEmailFromUsername(lower);
}