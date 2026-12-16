import { findRiderByTraccarToken, tokensMatch } from "@/lib/traccar-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { recordLocation } from "@/server/services/location";
import { isValidCoord } from "@/lib/geo";

function parseCoord(v: string | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parseTimestamp(raw: string | null): Date {
  if (!raw) return new Date();
  const n = Number(raw);
  if (Number.isFinite(n)) {
    const ms = n > 1e12 ? n : n * 1000;
    return new Date(ms);
  }
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

async function handleLocation(
  request: Request,
  params: URLSearchParams,
): Promise<Response> {
  const authHeader = request.headers.get("authorization");
  let token =
    params.get("id") ??
    params.get("token") ??
    (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null);

  if (!token && request.method === "POST") {
    const body = await request.text();
    const form = new URLSearchParams(body);
    token = form.get("id") ?? form.get("token") ?? token;
    for (const [k, v] of form.entries()) {
      if (!params.has(k)) params.set(k, v);
    }
  }

  if (!token) return new Response("Unauthorized", { status: 401 });

  const rider = await findRiderByTraccarToken(token);
  if (!rider || !tokensMatch(token, rider.traccarToken)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const rl = await checkRateLimit(`traccar:${rider.id}`, 1, 2000);
  if (!rl.allowed) return new Response("Rate limited", { status: 429 });

  const lat = parseCoord(params.get("lat"));
  const lng = parseCoord(params.get("lon") ?? params.get("lng"));
  if (lat == null || lng == null || !isValidCoord(lat, lng)) {
    return new Response("Bad request", { status: 400 });
  }

  const speedKnots = parseCoord(params.get("speed"));
  const speedMps =
    speedKnots != null ? (speedKnots * 1852) / 3600 : undefined;
  const heading = parseCoord(params.get("bearing") ?? params.get("heading"));
  const accuracy = parseCoord(params.get("accuracy"));

  await recordLocation({
    riderId: rider.id,
    lat,
    lng,
    heading,
    accuracyM: accuracy,
    speedMps: speedMps ?? undefined,
    source: "traccar",
    recordedAt: parseTimestamp(params.get("timestamp")),
  });

  return new Response(null, { status: 200 });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  return handleLocation(request, params);
}

export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  return handleLocation(request, params);
}