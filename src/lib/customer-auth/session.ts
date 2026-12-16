import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { getDb } from "@/db/client";
import { customers } from "@/db/schema/identity";
import { eq } from "drizzle-orm";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

const COOKIE_NAME = "barachiel_customer_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 90;

function secret(): string {
  const s = process.env.BETTER_AUTH_SECRET;
  if (!s) throw new Error("BETTER_AUTH_SECRET required");
  return s;
}

function sign(customerId: string, expiresAt: number): string {
  const payload = `${customerId}.${expiresAt}`;
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createCustomerSessionToken(customerId: string): string {
  const expiresAt = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const sig = sign(customerId, expiresAt);
  return `${customerId}.${expiresAt}.${sig}`;
}

function parseToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [customerId, expStr, sig] = parts;
  if (!customerId || !expStr || !sig) return null;
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const expected = sign(customerId, expiresAt);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return customerId;
}

export async function setCustomerSessionCookie(customerId: string) {
  const token = createCustomerSessionToken(customerId);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function clearCustomerSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCustomerSession(): Promise<{
  id: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
} | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const customerId = parseToken(raw);
  if (!customerId) return null;
  const [row] = await getDb()
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      avatarKey: customers.avatarKey,
      isBlocked: customers.isBlocked,
    })
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  if (!row || row.isBlocked) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    avatarUrl: publicAssetUrl(row.avatarKey),
  };
}