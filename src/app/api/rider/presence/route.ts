import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { setRiderPresence } from "@/server/services/dispatch";

const bodySchema = z.object({
  presence: z.enum(["offline", "available"]),
});

export async function POST(request: Request) {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError("VALIDATION", "Invalid body", 400);
  }
  if (rider.presence === "on_delivery" && parsed.data.presence === "offline") {
    await setRiderPresence(rider.id, "offline");
    return jsonOk({ presence: "offline" });
  }
  if (rider.presence === "on_delivery") {
    return jsonError("ON_DELIVERY", "Finish active delivery first", 409);
  }
  await setRiderPresence(rider.id, parsed.data.presence);
  return jsonOk({ presence: parsed.data.presence });
}