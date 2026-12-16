import {
  endOfDay,
  endOfMonth,
  startOfDay,
  startOfMonth,
  subDays,
} from "date-fns";

export type ReportPeriod = { from: Date; to: Date };

export function parseReportPeriod(
  period: string,
  fromParam?: string | null,
  toParam?: string | null,
): ReportPeriod {
  const now = new Date();
  if (period === "today") {
    return { from: startOfDay(now), to: endOfDay(now) };
  }
  if (period === "7d") {
    return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) };
  }
  if (period === "month") {
    return { from: startOfMonth(now), to: endOfMonth(now) };
  }
  if (period === "90d") {
    return { from: startOfDay(subDays(now, 89)), to: endOfDay(now) };
  }
  if (period === "custom" && fromParam && toParam) {
    return {
      from: startOfDay(new Date(fromParam)),
      to: endOfDay(new Date(toParam)),
    };
  }
  return { from: startOfDay(now), to: endOfDay(now) };
}