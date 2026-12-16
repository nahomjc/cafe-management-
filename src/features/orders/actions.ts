"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema/orders";
import { requireRole } from "@/lib/auth/session";
import { transitionOrder } from "@/server/services/orders";

export async function acceptOrder(orderId: string) {
  const staff = await requireRole(["owner", "cashier"]);
  await transitionOrder(orderId, "accepted", {
    type: "user",
    id: staff.userId,
    role: staff.role,
  });
  revalidatePath("/admin/orders");
}

const rejectSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().min(3).max(500),
});

export async function rejectOrder(orderId: string, reason: string) {
  const staff = await requireRole(["owner", "cashier"]);
  const parsed = rejectSchema.safeParse({ orderId, reason });
  if (!parsed.success) throw new Error("VALIDATION");

  await transitionOrder(orderId, "rejected", {
    type: "user",
    id: staff.userId,
    role: staff.role,
    note: reason,
  });

  await getDb()
    .update(orders)
    .set({ cancelReason: reason })
    .where(eq(orders.id, orderId));

  revalidatePath("/admin/orders");
}

export async function advanceOrderStatus(
  orderId: string,
  to: "preparing" | "ready" | "out_for_delivery" | "completed",
) {
  const staff = await requireRole(["owner", "cashier", "kitchen"]);
  await transitionOrder(orderId, to, {
    type: "user",
    id: staff.userId,
    role: staff.role,
  });
  revalidatePath("/admin/orders");
}