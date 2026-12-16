import { checkoutSchema } from "@/features/checkout/schemas";
import { jsonError, jsonOk } from "@/lib/api/response";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCustomerSession } from "@/lib/customer-auth/session";
import { createWebOrder } from "@/server/services/orders";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("VALIDATION", "Invalid checkout payload", 400);
  }

  const rl = await checkRateLimit(
    `checkout:${ip}:${parsed.data.customerPhone}`,
    10,
    10 * 60_000,
  );
  if (!rl.allowed) {
    return jsonError("RATE_LIMIT", "Too many checkout attempts", 429);
  }

  const idempotencyKey =
    request.headers.get("Idempotency-Key") ??
    request.headers.get("idempotency-key") ??
    undefined;

  try {
    const session = await getCustomerSession();
    const result = await createWebOrder({
      ...parsed.data,
      idempotencyKey,
      loggedInCustomerId: session?.id,
    });
    return jsonOk(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "CHECKOUT_FAILED";
    if (msg === "DELIVERY_OUT_OF_RANGE") {
      return jsonError("OUT_OF_RANGE", "We don't deliver this far yet", 400);
    }
    if (msg === "MIN_ORDER") {
      return jsonError("MIN_ORDER", "Order total below minimum", 400);
    }
    if (msg === "PARTNER_DISABLED") {
      return jsonError(
        "PARTNER_DISABLED",
        "Partner delivery is not available",
        400,
      );
    }
    if (msg.startsWith("ITEM_UNAVAILABLE")) {
      return jsonError("STALE_CART", "Menu changed — refresh your cart", 409);
    }
    return jsonError("CHECKOUT_FAILED", "Could not place order", 500);
  }
}