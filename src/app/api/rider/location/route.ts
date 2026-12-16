import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { recordLocation } from "@/server/services/location";

const bodySchema = z.object({
  lat: z.number(),
  lng: z.number(),
  heading: z.number().optional(),
  accuracyM: z.number().optional(),
  recordedAt: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError("VALIDATION", "Invalid body", 400);
  }
  const result = await recordLocation({
    riderId: rider.id,
    lat: parsed.data.lat,
    lng: parsed.data.lng,
    heading: parsed.data.heading,
    accuracyM: parsed.data.accuracyM,
    source: "traccar",
    recordedAt: parsed.data.recordedAt
      ? new Date(parsed.data.recordedAt)
      : new Date(),
  });
  return jsonOk(result);
}