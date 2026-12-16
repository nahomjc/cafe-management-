import { toZonedTime, fromZonedTime } from "date-fns-tz";
import {
  startOfDay,
  endOfDay,
  format,
  parseISO,
  isValid,
} from "date-fns";

export const BUSINESS_TIMEZONE = "Africa/Addis_Ababa";

/** Business-day boundaries in Addis Ababa (start hour from settings, default 0). */
export function businessDayRange(
  date: Date,
  businessDayStartHour = 0,
): { start: Date; end: Date; businessDate: string } {
  const zoned = toZonedTime(date, BUSINESS_TIMEZONE);
  let anchor = startOfDay(zoned);
  if (businessDayStartHour > 0) {
    anchor = new Date(anchor);
    anchor.setHours(businessDayStartHour, 0, 0, 0);
    if (zoned < anchor) {
      anchor.setDate(anchor.getDate() - 1);
    }
  }
  const end = endOfDay(anchor);
  if (businessDayStartHour > 0) {
    end.setHours(23, 59, 59, 999);
  }
  const businessDate = format(anchor, "yyyy-MM-dd");
  return {
    start: fromZonedTime(anchor, BUSINESS_TIMEZONE),
    end: fromZonedTime(end, BUSINESS_TIMEZONE),
    businessDate,
  };
}

export function formatInBusinessTz(
  date: Date | string,
  pattern = "yyyy-MM-dd HH:mm",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "";
  return format(toZonedTime(d, BUSINESS_TIMEZONE), pattern);
}