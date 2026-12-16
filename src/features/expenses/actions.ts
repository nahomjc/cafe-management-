"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { expenses } from "@/db/schema/inventory";
import { requireRole } from "@/lib/auth/session";

export async function createExpense(formData: FormData) {
  const staff = await requireRole(["owner", "cashier"], "/admin/expenses");
  const categoryId = String(formData.get("categoryId") ?? "");
  const amountEtb = Number(formData.get("amountEtb"));
  const expenseDate = String(formData.get("expenseDate") ?? "");
  const note = String(formData.get("note") ?? "");
  if (!categoryId || !expenseDate || !Number.isFinite(amountEtb)) {
    throw new Error("VALIDATION");
  }
  await getDb().insert(expenses).values({
    categoryId,
    amountSantim: Math.round(amountEtb * 100),
    expenseDate,
    note: note || null,
    createdBy: staff.userId,
  });
  revalidatePath("/admin/expenses");
}

export async function saveExpense(formData: FormData) {
  const staff = await requireRole(["owner", "cashier"], "/admin/expenses");
  const id = String(formData.get("id") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const amountEtb = Number(formData.get("amountEtb"));
  const expenseDate = String(formData.get("expenseDate") ?? "");
  const note = String(formData.get("note") ?? "");
  if (!id || !categoryId || !expenseDate || !Number.isFinite(amountEtb)) {
    throw new Error("VALIDATION");
  }
  await getDb()
    .update(expenses)
    .set({
      categoryId,
      amountSantim: Math.round(amountEtb * 100),
      expenseDate,
      note: note || null,
      updatedAt: new Date(),
    })
    .where(eq(expenses.id, id));
  void staff;
  revalidatePath("/admin/expenses");
}

export async function deleteExpense(formData: FormData) {
  await requireRole(["owner", "cashier"], "/admin/expenses");
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("VALIDATION");
  await getDb().delete(expenses).where(eq(expenses.id, id));
  revalidatePath("/admin/expenses");
}