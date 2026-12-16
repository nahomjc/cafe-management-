import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema/orders";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireRole(["owner", "cashier", "kitchen"], "/admin/orders");

  const rows = await getDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      totalSantim: orders.totalSantim,
      createdAt: orders.createdAt,
      customerName: orders.customerName,
      type: orders.type,
    })
    .from(orders)
    .where(eq(orders.status, "pending"))
    .orderBy(desc(orders.createdAt))
    .limit(20);

  return Response.json({ orders: rows });
}