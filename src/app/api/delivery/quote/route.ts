import { checkRateLimit } from "@/lib/rate-limit";
import { jsonError, jsonOk } from "@/lib/api/response";
import { deliveryQuoteSchema } from "@/features/checkout/schemas";
import { quoteDelivery } from "@/server/services/zones";
import { getSetting } from "@/lib/settings/get-setting";
import { isValidCoord } from "@/lib/geo";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = await checkRateLimit(`quote:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return jsonError("RATE_LIMIT", "Too many requests", 429);
  }

  const body = await request.json().catch(() => null);
  const parsed = deliveryQuoteSchema.safeParse(body);
  if (!parsed.success || !isValidCoord(parsed.data.lat, parsed.data.lng)) {
    return jsonError("VALIDATION", "Invalid coordinates", 400);
  }

  const quote = await quoteDelivery(parsed.data.lat, parsed.data.lng);
  const avgSpeed = await getSetting("avg_bike_speed_kmh");
  const etaMinutes = quote.zone
    ? Math.max(10, Math.round((quote.zone.distanceKm / avgSpeed) * 60) + 10)
    : null;

  return jsonOk({
    deliverable: quote.deliverable,
    distanceKm: quote.zone?.distanceKm ?? null,
    zoneName: quote.zone?.zoneName ?? null,
    feeSantim: quote.zone?.feeSantim ?? null,
    etaMinutes,
    availableBikes: quote.deliverable ? 2 : 0,
  });
}