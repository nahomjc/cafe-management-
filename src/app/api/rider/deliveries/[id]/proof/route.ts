import { nanoid } from "nanoid";
import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { getDb } from "@/db/client";
import { deliveries } from "@/db/schema/delivery";
import { eq } from "drizzle-orm";
import { getStorage } from "@/server/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: deliveryId } = await context.params;
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;

  const [delivery] = await getDb()
    .select()
    .from(deliveries)
    .where(eq(deliveries.id, deliveryId))
    .limit(1);
  if (!delivery || delivery.riderId !== rider.id) {
    return jsonError("NOT_FOUND", "Delivery not found", 404);
  }

  const form = await request.formData();
  const file = form.get("file");
  const kind = form.get("kind") === "handoff" ? "handoff" : "payment";
  if (!(file instanceof File) || file.size === 0) {
    return jsonError("VALIDATION", "No file", 400);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = file.type.includes("png") ? "png" : "jpg";
  const folder =
    kind === "handoff"
      ? `handoff-proofs/delivery-${deliveryId}`
      : `payment-proofs/delivery-${deliveryId}`;
  const key = `${folder}/${nanoid(12)}.${ext}`;
  await getStorage().put(key, buf, {
    contentType: file.type || "image/jpeg",
    visibility: "private",
  });
  return jsonOk({
    proofPhotoKey: key,
    kind,
  });
}