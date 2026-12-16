import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema/orders";
import { jsonError, jsonOk } from "@/lib/api/response";
import { getCustomerSession } from "@/lib/customer-auth/session";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return jsonError("UNAUTHORIZED", "Sign in with your phone", 401);
  }

  const rows = await getDb()
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      type: orders.type,
      totalSantim: orders.totalSantim,
      publicToken: orders.publicToken,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.customerId, session.id))
    .orderBy(desc(orders.createdAt))
    .limit(40);

  return jsonOk({ orders: rows });
}