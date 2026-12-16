import { requireRole } from "@/lib/auth/session";
import { parseReportPeriod } from "@/lib/reports/period";
import { toCsv } from "@/lib/reports/csv";
import { jsonError } from "@/lib/api/response";
import { runReport, type ReportType } from "@/server/services/reports";

const TYPES = new Set<ReportType>([
  "sales",
  "best-sellers",
  "busy-hours",
  "profit",
  "profit-month",
  "riders",
  "ratings",
]);

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ type: string }> },
) {
  await requireRole(["owner", "cashier"], "/admin/reports");
  const { type } = await context.params;
  if (!TYPES.has(type as ReportType)) {
    return jsonError("NOT_FOUND", "Unknown report type", 404);
  }

  const url = new URL(request.url);
  const period = parseReportPeriod(
    url.searchParams.get("period") ?? "today",
    url.searchParams.get("from"),
    url.searchParams.get("to"),
  );

  let data: unknown;
  try {
    data = await runReport(type as ReportType, period);
  } catch {
    return jsonError("REPORT_FAILED", "Could not load report", 500);
  }

  const format = url.searchParams.get("format") ?? "json";
  if (format === "csv") {
    const rows = flattenForCsv(data);
    const csv = toCsv(rows);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${type}.csv"`,
      },
    });
  }

  return Response.json({ data, period });
}

function flattenForCsv(data: unknown): Record<string, unknown>[] {
  if (!data || typeof data !== "object") return [];
  const obj = data as Record<string, unknown>;
  if (Array.isArray(obj.rows)) {
    return obj.rows as Record<string, unknown>[];
  }
  if (Array.isArray(data)) {
    return data as Record<string, unknown>[];
  }
  return [obj];
}