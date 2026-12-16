import "server-only";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { dailyClosings } from "@/db/schema/inventory";
import { expenses } from "@/db/schema/inventory";
import { orders, payments } from "@/db/schema/orders";
import { getSetting } from "@/lib/settings/get-setting";

function dayBounds(dateStr: string) {
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  const end = new Date(`${dateStr}T23:59:59.999Z`);
  return { start, end };
}

export async function computeClosingTotals(businessDate: string) {
  const db = getDb();
  const { start, end } = dayBounds(businessDate);

  const [orderAgg] = await db
    .select({
      count: sql<number>`count(*)::int`,
      gross: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .where(
      and(
        eq(orders.status, "completed"),
        gte(orders.completedAt, start),
        lte(orders.completedAt, end),
      ),
    );

  const payRows = await db
    .select({
      method: payments.method,
      total: sql<number>`coalesce(sum(${payments.collectedAmountSantim}), 0)::int`,
    })
    .from(payments)
    .innerJoin(orders, eq(orders.id, payments.orderId))
    .where(
      and(
        eq(orders.status, "completed"),
        gte(orders.completedAt, start),
        lte(orders.completedAt, end),
      ),
    )
    .groupBy(payments.method);

  const byMethod: Record<string, number> = {};
  for (const row of payRows) {
    byMethod[row.method] = row.total;
  }

  const [expAgg] = await db
    .select({
      total: sql<number>`coalesce(sum(${expenses.amountSantim}), 0)::int`,
    })
    .from(expenses)
    .where(eq(expenses.expenseDate, businessDate));

  return {
    ordersCompleted: orderAgg?.count ?? 0,
    grossSantim: orderAgg?.gross ?? 0,
    cashSantim: byMethod.cash ?? 0,
    telebirrSantim: byMethod.telebirr ?? 0,
    cbeSantim: byMethod.cbe ?? 0,
    expensesSantim: expAgg?.total ?? 0,
  };
}

export async function getOrCreateOpenClosing(businessDate: string) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(dailyClosings)
    .where(eq(dailyClosings.businessDate, businessDate))
    .limit(1);
  if (existing) return existing;

  const openingFloatSantim = await getSetting("opening_float_santim");
  const totals = await computeClosingTotals(businessDate);
  const [created] = await db
    .insert(dailyClosings)
    .values({
      businessDate,
      status: "open",
      openingFloatSantim,
      totals,
    })
    .returning();
  return created!;
}

export async function closeDay(
  businessDate: string,
  countedCashSantim: number,
  userId: string,
  notes?: string,
) {
  const db = getDb();
  const totals = await computeClosingTotals(businessDate);
  const opening = await getOrCreateOpenClosing(businessDate);

  const [updated] = await db
    .update(dailyClosings)
    .set({
      status: "closed",
      countedCashSantim,
      totals,
      notes: notes ?? null,
      closedBy: userId,
      closedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(dailyClosings.id, opening.id))
    .returning();
  return updated!;
}

export async function listClosings(limit = 14) {
  return getDb()
    .select()
    .from(dailyClosings)
    .orderBy(sql`${dailyClosings.businessDate} desc`)
    .limit(limit);
}