import "server-only";
import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import type { DashboardAnalytics } from "@/lib/admin/dashboard-analytics-types";
import { endOfDay, format, startOfDay, subDays } from "date-fns";
import { getDb } from "@/db/client";
import { orders, orderItems, payments } from "@/db/schema/orders";
import { parseReportPeriod } from "@/lib/reports/period";
import { reportBusyHours } from "@/server/services/reports";

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  telebirr: "Telebirr",
  cbe: "CBE",
};

const TYPE_LABELS: Record<string, string> = {
  delivery: "Delivery",
  pickup: "Pickup",
  dine_in: "Dine-in",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
};

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const db = getDb();
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const yesterdayStart = startOfDay(subDays(now, 1));
  const yesterdayEnd = endOfDay(subDays(now, 1));
  const weekPeriod = parseReportPeriod("7d");
  const completedToday = and(
    eq(orders.status, "completed"),
    gte(orders.completedAt, todayStart),
    lte(orders.completedAt, todayEnd),
  );
  const completedYesterday = and(
    eq(orders.status, "completed"),
    gte(orders.completedAt, yesterdayStart),
    lte(orders.completedAt, yesterdayEnd),
  );
  const completedWeek = and(
    eq(orders.status, "completed"),
    gte(orders.completedAt, weekPeriod.from),
    lte(orders.completedAt, weekPeriod.to),
  );

  const [todaySales] = await db
    .select({
      total: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(completedToday);

  const [yesterdaySales] = await db
    .select({
      total: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .where(completedYesterday);

  const [weekSales] = await db
    .select({
      total: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(completedWeek);

  const [pending] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(eq(orders.status, "pending"));

  const [unverified] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(payments)
    .where(eq(payments.status, "pending_verification"));

  const dailyRows = await db
    .select({
      day: sql<string>`date_trunc('day', ${orders.completedAt})::date`,
      revenueSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
      orders: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(completedWeek)
    .groupBy(sql`date_trunc('day', ${orders.completedAt})::date`)
    .orderBy(sql`date_trunc('day', ${orders.completedAt})::date`);

  const dayMap = new Map(
    dailyRows.map((r) => [
      String(r.day).slice(0, 10),
      { revenueSantim: r.revenueSantim, orders: r.orders },
    ]),
  );

  const dailySales: DashboardAnalytics["dailySales"] = [];
  for (let i = 6; i >= 0; i--) {
    const d = startOfDay(subDays(now, i));
    const key = format(d, "yyyy-MM-dd");
    const row = dayMap.get(key);
    dailySales.push({
      day: key,
      label: format(d, "EEE"),
      revenueSantim: row?.revenueSantim ?? 0,
      orders: row?.orders ?? 0,
    });
  }

  const mixRows = await db
    .select({
      type: orders.type,
      count: sql<number>`count(*)::int`,
      revenueSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .where(completedWeek)
    .groupBy(orders.type);

  const orderMix = mixRows.map((r) => ({
    type: r.type,
    label: TYPE_LABELS[r.type] ?? r.type,
    count: r.count,
    revenueSantim: r.revenueSantim,
  }));

  const payRows = await db
    .select({
      method: payments.method,
      count: sql<number>`count(*)::int`,
      revenueSantim: sql<number>`coalesce(sum(${orders.totalSantim}), 0)::int`,
    })
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(completedWeek)
    .groupBy(payments.method);

  const paymentMethods = payRows.map((r) => ({
    method: r.method,
    label: METHOD_LABELS[r.method] ?? r.method,
    count: r.count,
    revenueSantim: r.revenueSantim,
  }));

  const hourRows = await db
    .select({
      hour: sql<number>`extract(hour from ${orders.createdAt})::int`,
      orders: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(
      and(
        gte(orders.createdAt, todayStart),
        lte(orders.createdAt, todayEnd),
        sql`${orders.status} <> 'rejected'`,
      ),
    )
    .groupBy(sql`extract(hour from ${orders.createdAt})`);

  const hourMap = new Map(hourRows.map((r) => [r.hour, r.orders]));
  const hourlyToday = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${hour}`,
    orders: hourMap.get(hour) ?? 0,
  }));

  const topRows = await db
    .select({
      name: orderItems.nameSnapshot,
      units: sql<number>`sum(${orderItems.quantity})::int`,
      revenueSantim: sql<number>`sum(${orderItems.lineTotalSantim})::int`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(completedWeek)
    .groupBy(orderItems.nameSnapshot)
    .orderBy(sql`sum(${orderItems.lineTotalSantim}) desc`)
    .limit(6);

  const topItems = topRows.map((r) => ({
    name: r.name.length > 28 ? `${r.name.slice(0, 26)}…` : r.name,
    units: r.units,
    revenueSantim: r.revenueSantim,
  }));

  const statusRows = await db
    .select({
      status: orders.status,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(
      inArray(orders.status, [
        "pending",
        "accepted",
        "preparing",
        "ready",
        "out_for_delivery",
      ]),
    )
    .groupBy(orders.status);

  const statusCounts = statusRows.map((r) => ({
    status: r.status,
    label: STATUS_LABELS[r.status] ?? r.status,
    count: r.count,
  }));

  const busyHours = await reportBusyHours(weekPeriod);

  const todayCount = todaySales?.count ?? 0;
  const todayTotal = todaySales?.total ?? 0;

  return {
    kpis: {
      todaySalesSantim: todayTotal,
      todayOrderCount: todayCount,
      yesterdaySalesSantim: yesterdaySales?.total ?? 0,
      avgOrderSantim: todayCount > 0 ? Math.round(todayTotal / todayCount) : 0,
      pendingCount: pending?.count ?? 0,
      unverifiedPayments: unverified?.count ?? 0,
      weekSalesSantim: weekSales?.total ?? 0,
      weekOrderCount: weekSales?.count ?? 0,
    },
    dailySales,
    orderMix,
    paymentMethods,
    hourlyToday,
    topItems,
    statusCounts,
    busyHours,
  };
}