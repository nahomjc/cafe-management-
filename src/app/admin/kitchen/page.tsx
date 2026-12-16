import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, orderItems } from "@/db/schema/orders";
import { requireRole } from "@/lib/auth/session";
import { KitchenTicket } from "@/features/orders/kitchen-ticket";

export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  await requireRole(["owner", "cashier", "kitchen"], "/admin/orders");

  const rows = await getDb()
    .select()
    .from(orders)
    .where(
      and(
        inArray(orders.status, ["accepted", "preparing", "ready"]),
      ),
    )
    .orderBy(asc(orders.createdAt));

  const itemsByOrder = new Map<string, { name: string; qty: number }[]>();
  for (const o of rows) {
    const items = await getDb()
      .select({
        name: orderItems.nameSnapshot,
        qty: orderItems.quantity,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, o.id));
    itemsByOrder.set(
      o.id,
      items.map((i) => ({ name: i.name, qty: i.qty })),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        Kitchen board
      </h1>
      <div className="grid gap-4 md:grid-cols-3">
        {(["accepted", "preparing", "ready"] as const).map((col) => (
          <div key={col} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase text-text-muted">
              {col}
            </h2>
            {rows
              .filter((o) => o.status === col)
              .map((o) => (
                <KitchenTicket
                  key={o.id}
                  orderId={o.id}
                  orderNumber={o.orderNumber}
                  status={o.status}
                  elapsedMin={Math.floor(
                    (Date.now() - new Date(o.createdAt).getTime()) / 60_000,
                  )}
                  items={itemsByOrder.get(o.id) ?? []}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}