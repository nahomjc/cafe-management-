import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { riderMarkDelivered } from "@/server/services/dispatch";
import { PaymentProofRequiredError } from "@/server/services/payments";

const bodySchema = z.object({
  method: z.enum(["cash", "telebirr", "cbe"]),
  collectedAmountSantim: z.number().int().optional(),
  handoffProofPhotoKey: z.string().min(1),
  proofPhotoKey: z.string().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const { rider } = auth.session;
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError("VALIDATION", "Invalid body", 400);
  }
  try {
    await riderMarkDelivered(id, rider.id, parsed.data);
    return jsonOk({ ok: true });
  } catch (e) {
    if (e instanceof PaymentProofRequiredError) {
      return jsonError("PAYMENT_PROOF_REQUIRED", e.message, 409);
    }
    const msg = e instanceof Error ? e.message : "FAILED";
    if (msg === "HANDOFF_PROOF_REQUIRED") {
      return jsonError("HANDOFF_PROOF_REQUIRED", "Order photo required", 409);
    }
    if (msg === "PAYMENT_PROOF_REQUIRED") {
      return jsonError("PAYMENT_PROOF_REQUIRED", "Payment screenshot required", 409);
    }
    return jsonError(msg, msg, 400);
  }
}