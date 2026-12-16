import "server-only";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { customers } from "@/db/schema/identity";
import { normalizeEthiopianPhone } from "@/lib/phone";

export function normalizePhone(raw: string): string | null {
  return normalizeEthiopianPhone(raw);
}

export async function registerOrLoginCustomer(input: {
  phone: string;
  password: string;
  name?: string;
}): Promise<{ id: string; name: string; phone: string; isNew: boolean }> {
  const phone = normalizePhone(input.phone);
  if (!phone || input.password.length < 6) {
    throw new Error("VALIDATION");
  }

  const db = getDb();
  let [existing] = await db
    .select()
    .from(customers)
    .where(eq(customers.phone, phone))
    .limit(1);

  if (!existing) {
    const digits = phone.replace(/\D/g, "");
    const alt = digits.startsWith("251") ? `+${digits}` : phone;
    if (alt !== phone) {
      [existing] = await db
        .select()
        .from(customers)
        .where(eq(customers.phone, alt))
        .limit(1);
    }
  }

  if (!existing) {
    const name = (input.name ?? "").trim() || "Guest";
    const passwordHash = await bcrypt.hash(input.password, 10);
    const [created] = await db
      .insert(customers)
      .values({ name, phone, passwordHash })
      .returning();
    if (!created) throw new Error("FAILED");
    return {
      id: created.id,
      name: created.name,
      phone: created.phone,
      isNew: true,
    };
  }

  if (existing.isBlocked) throw new Error("BLOCKED");

  if (!existing.passwordHash) {
    const passwordHash = await bcrypt.hash(input.password, 10);
    const name = (input.name ?? "").trim() || existing.name;
    await db
      .update(customers)
      .set({ passwordHash, name, updatedAt: new Date() })
      .where(eq(customers.id, existing.id));
    return {
      id: existing.id,
      name,
      phone: existing.phone,
      isNew: false,
    };
  }

  const ok = await bcrypt.compare(input.password, existing.passwordHash);
  if (!ok) throw new Error("INVALID_CREDENTIALS");

  return {
    id: existing.id,
    name: existing.name,
    phone: existing.phone,
    isNew: false,
  };
}