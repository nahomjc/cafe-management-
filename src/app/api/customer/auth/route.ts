import { jsonError, jsonOk } from "@/lib/api/response";
import { registerOrLoginCustomer } from "@/lib/customer-auth/credentials";
import { setCustomerSessionCookie } from "@/lib/customer-auth/session";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    phone?: string;
    password?: string;
    name?: string;
  } | null;
  const phone = String(body?.phone ?? "");
  const password = String(body?.password ?? "");
  const name = body?.name ? String(body.name) : undefined;

  try {
    const customer = await registerOrLoginCustomer({ phone, password, name });
    await setCustomerSessionCookie(customer.id);
    return jsonOk({
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
      },
      isNew: customer.isNew,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AUTH_FAILED";
    if (msg === "VALIDATION") {
      return jsonError(
        "VALIDATION",
        "Use a valid Ethiopian mobile (09… or 07…) and password (6+ characters).",
        400,
      );
    }
    if (msg === "INVALID_CREDENTIALS") {
      return jsonError("INVALID_CREDENTIALS", "Wrong phone or password.", 401);
    }
    if (msg === "BLOCKED") {
      return jsonError("BLOCKED", "This account cannot order.", 403);
    }
    const detail =
      process.env.NODE_ENV === "development" && e instanceof Error
        ? e.message
        : undefined;
    console.error("[customer/auth]", e);
    return jsonError(
      "AUTH_FAILED",
      detail?.includes("password_hash")
        ? "Database needs migration: run pnpm db:customer-auth"
        : "Could not sign in. Check phone (09…) and password (6+ chars).",
      500,
    );
  }
}