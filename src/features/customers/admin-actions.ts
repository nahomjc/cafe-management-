"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { customers } from "@/db/schema/identity";
import { requireRole } from "@/lib/auth/session";

export async function setCustomerBlocked(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/customers");
  const customerId = String(formData.get("customerId") ?? "");
  const isBlocked = formData.get("isBlocked") === "true";
  if (!customerId) throw new Error("VALIDATION");

  await getDb()
    .update(customers)
    .set({ isBlocked, updatedAt: new Date() })
    .where(eq(customers.id, customerId));

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${customerId}`);
}

export async function updateCustomerNotes(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/customers");
  const customerId = String(formData.get("customerId") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  if (!customerId) throw new Error("VALIDATION");

  await getDb()
    .update(customers)
    .set({ notes: notes.length > 0 ? notes : null, updatedAt: new Date() })
    .where(eq(customers.id, customerId));

  revalidatePath(`/admin/customers/${customerId}`);
}