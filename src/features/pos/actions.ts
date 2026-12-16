"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createPosOrder } from "@/server/services/pos";
import { cartLineSchema } from "@/features/checkout/schemas";

const posSchema = z.object({
  type: z.enum(["dine_in", "takeaway"]),
  lines: z.array(cartLineSchema).min(1),
  tableNumber: z.string().optional(),
  notes: z.string().optional(),
  customerName: z.string().optional(),
});

export async function submitPosSale(raw: z.infer<typeof posSchema>) {
  const staff = await requireRole(["owner", "cashier"]);
  const parsed = posSchema.safeParse(raw);
  if (!parsed.success) throw new Error("VALIDATION");

  const result = await createPosOrder({
    ...parsed.data,
    placedByUserId: staff.userId,
  });
  revalidatePath("/admin/pos");
  revalidatePath("/admin");
  return result;
}