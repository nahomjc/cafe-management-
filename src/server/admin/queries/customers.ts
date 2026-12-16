import "server-only";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { customerAddresses, customers } from "@/db/schema/identity";
import { orders } from "@/db/schema/orders";
import type { AdminListParams } from "@/lib/admin/list-params";
import { listOffset, parseSort } from "@/lib/admin/list-params";

export async function queryAdminCustomers(params: AdminListParams) {
  const db = getDb();
  const parts = [];
  if (params.q) {
    const like = `%${params.q}%`;
    parts.push(or(ilike(customers.name, like), ilike(customers.phone, like)));
  }
  if (params.filters.blocked === "true") {
    parts.push(eq(customers.isBlocked, true));
  } else if (params.filters.blocked === "false") {
    parts.push(eq(customers.isBlocked, false));
  }
  const where = parts.length ? and(...parts) : undefined;

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(customers)
    .where(where);
  const total = countRows[0]?.count ?? 0;

  const { field, dir } = parseSort(params.sort, {
    lastOrderAt: ["asc", "desc"],
    name: ["asc", "desc"],
    ordersCount: ["asc", "desc"],
    totalSpentSantim: ["asc", "desc"],
  }, { field: "lastOrderAt", dir: "desc" });

  const col =
    field === "name"
      ? customers.name
      : field === "ordersCount"
        ? customers.ordersCount
        : field === "totalSpentSantim"
          ? customers.totalSpentSantim
          : customers.lastOrderAt;
  const orderBy = dir === "asc" ? asc(col) : desc(col);

  const rows = await db
    .select()
    .from(customers)
    .where(where)
    .orderBy(orderBy)
    .limit(params.pageSize)
    .offset(listOffset(params));

  return { rows, total };
}

export async function getAdminCustomerDetail(customerId: string) {
  const db = getDb();
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  if (!customer) return null;

  const addresses = await db
    .select()
    .from(customerAddresses)
    .where(eq(customerAddresses.customerId, customerId))
    .orderBy(desc(customerAddresses.isDefault), asc(customerAddresses.createdAt));

  const recentOrders = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      type: orders.type,
      totalSantim: orders.totalSantim,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(25);

  return { customer, addresses, recentOrders };
}