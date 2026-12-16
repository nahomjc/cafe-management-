"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { menuItems } from "@/db/schema/catalogue";
import { requireRole } from "@/lib/auth/session";

export async function toggleMenuItemAvailability(itemId: string, available: boolean) {
  await requireRole(["owner"], "/admin/menu");
  await getDb()
    .update(menuItems)
    .set({ isAvailable: available, updatedAt: new Date() })
    .where(eq(menuItems.id, itemId));
  revalidatePath("/admin/menu");
  const { revalidateTag } = await import("next/cache");
  revalidateTag("menu", { expire: 0 });
}