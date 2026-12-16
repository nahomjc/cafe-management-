import "server-only";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, orderItems, payments } from "@/db/schema/orders";
import { deliveries, riders } from "@/db/schema/delivery";
import { expenses } from "@/db/schema/inventory";
import { ratings } from "@/db/schema/misc";
import type { ReportPeriod } from "@/lib/reports/period";

const completedInPeriod = (period: ReportPeriod) =>
  and(
    eq(orders.status, "completed"),
    gte(orders.completedAt, period.from),
    lte(orders.completedAt, period.to),
  );

export async function reportSales(period: ReportPeriod) {
  const db = getDb();
  const rows = await db
    .select({
      day: sql<string>`date_trunc('day', ${orders.completedAt})::date`,
      type: orders.type,
      source: orders.source,
      method: payments.method,
      totalSantim: sql<number>`sum(${orders.totalSantim})::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(completedInPeriod(period))
    .groupBy(
      sql`date_trunc('day', ${orders.completedAt})::date`,
      orders.type,
      orders.source,
      payments.method,
    );

  const gross = await db
    .select({
      totalSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
      orderCount: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(completedInPeriod(period));

  return { rows, summary: gross[0] ?? { totalSantim: 0, orderCount: 0 } };
}

export async function reportBestSellers(period: ReportPeriod) {
  const db = getDb();
  return db
    .select({
      name: orderItems.nameSnapshot,
      menuItemId: orderItems.menuItemId,
      units: sql<number>`sum(${orderItems.quantity})::int`,
      revenueSantim: sql<number>`sum(${orderItems.lineTotalSantim})::int`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(completedInPeriod(period))
    .groupBy(orderItems.menuItemId, orderItems.nameSnapshot)
    .orderBy(sql`sum(${orderItems.lineTotalSantim}) desc`)
    .limit(50);
}

export async function reportBusyHours(period: ReportPeriod) {
  const db = getDb();
  return db
    .select({
      weekday: sql<number>`extract(dow from ${orders.createdAt})::int`,
      hour: sql<number>`extract(hour from ${orders.createdAt})::int`,
      orders: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, period.from),
        lte(orders.createdAt, period.to),
        sql`${orders.status} <> 'rejected'`,
      ),
    )
    .groupBy(
      sql`extract(dow from ${orders.createdAt})`,
      sql`extract(hour from ${orders.createdAt})`,
    );
}

export async function reportProfit(period: ReportPeriod) {
  const db = getDb();
  const [sales] = await db
    .select({
      grossSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .where(completedInPeriod(period));

  const [exp] = await db
    .select({
      totalSantim: sql<number>`coalesce(sum(${expenses.amountSantim}), 0)::int`,
    })
    .from(expenses)
    .where(
      and(
        gte(expenses.expenseDate, period.from.toISOString().slice(0, 10)),
        lte(expenses.expenseDate, period.to.toISOString().slice(0, 10)),
      ),
    );

  const [riderEarn] = await db
    .select({
      totalSantim: sql<number>`coalesce(sum(${deliveries.riderEarningSantim}), 0)::int`,
    })
    .from(deliveries)
    .where(
      and(
        eq(deliveries.status, "delivered"),
        gte(deliveries.deliveredAt, period.from),
        lte(deliveries.deliveredAt, period.to),
      ),
    );

  const gross = sales?.grossSantim ?? 0;
  const expenseTotal = exp?.totalSantim ?? 0;
  const riderTotal = riderEarn?.totalSantim ?? 0;

  return {
    grossSantim: gross,
    expensesSantim: expenseTotal,
    riderEarningsSantim: riderTotal,
    netProfitSantim: gross - expenseTotal - riderTotal,
    cogsNote:
      "Ingredient COGS is informational only; purchases are booked as expenses.",
  };
}

export async function reportRiders(period: ReportPeriod) {
  const db = getDb();
  return db
    .select({
      riderId: riders.id,
      name: riders.name,
      type: riders.type,
      deliveries: sql<number>`count(${deliveries.id})::int`,
      earningsSantim: sql<number>`coalesce(sum(${deliveries.riderEarningSantim}), 0)::int`,
      avgMinutes: sql<number>`coalesce(avg(extract(epoch from (${deliveries.deliveredAt} - ${deliveries.assignedAt})) / 60), 0)::float`,
      onTimePercent: sql<number>`coalesce(
        100.0 * avg(case when ${deliveries.lateFlaggedAt} is null then 1.0 else 0.0 end),
        0
      )::float`,
    })
    .from(deliveries)
    .innerJoin(riders, eq(riders.id, deliveries.riderId))
    .where(
      and(
        eq(deliveries.status, "delivered"),
        gte(deliveries.deliveredAt, period.from),
        lte(deliveries.deliveredAt, period.to),
      ),
    )
    .groupBy(riders.id, riders.name, riders.type);
}

export async function reportProfitByMonth(period: ReportPeriod) {
  const db = getDb();
  return db
    .select({
      month: sql<string>`to_char(date_trunc('month', ${orders.completedAt}), 'YYYY-MM')`,
      grossSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
      orderCount: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(completedInPeriod(period))
    .groupBy(sql`date_trunc('month', ${orders.completedAt})`)
    .orderBy(sql`date_trunc('month', ${orders.completedAt})`);
}

export async function reportRatingsDistribution(period: ReportPeriod) {
  const db = getDb();
  const dist = await db
    .select({
      stars: ratings.stars,
      count: sql<number>`count(*)::int`,
    })
    .from(ratings)
    .where(
      and(gte(ratings.createdAt, period.from), lte(ratings.createdAt, period.to)),
    )
    .groupBy(ratings.stars)
    .orderBy(ratings.stars);
  const full = await reportRatings(period);
  return { ...full, distribution: dist };
}

export async function reportRatings(period: ReportPeriod) {
  const db = getDb();
  const rows = await db
    .select({
      stars: ratings.stars,
      deliveryStars: ratings.deliveryStars,
      comment: ratings.comment,
      orderNumber: orders.orderNumber,
      createdAt: ratings.createdAt,
    })
    .from(ratings)
    .innerJoin(orders, eq(orders.id, ratings.orderId))
    .where(
      and(gte(ratings.createdAt, period.from), lte(ratings.createdAt, period.to)),
    );

  const [avg] = await db
    .select({
      avgStars: sql<number>`coalesce(avg(${ratings.stars}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(ratings)
    .where(
      and(gte(ratings.createdAt, period.from), lte(ratings.createdAt, period.to)),
    );

  return { rows, summary: avg ?? { avgStars: 0, count: 0 } };
}

export type ReportType =
  | "sales"
  | "best-sellers"
  | "busy-hours"
  | "profit"
  | "profit-month"
  | "riders"
  | "ratings";

export async function runReport(type: ReportType, period: ReportPeriod) {
  switch (type) {
    case "sales":
      return reportSales(period);
    case "best-sellers":
      return reportBestSellers(period);
    case "busy-hours":
      return reportBusyHours(period);
    case "profit":
      return reportProfit(period);
    case "profit-month":
      return reportProfitByMonth(period);
    case "riders":
      return reportRiders(period);
    case "ratings":
      return reportRatingsDistribution(period);
    default:
      throw new Error("UNKNOWN_REPORT");
  }
}