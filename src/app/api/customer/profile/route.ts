import { jsonError, jsonOk } from "@/lib/api/response";
import { getCustomerSession } from "@/lib/customer-auth/session";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import { getDb } from "@/db/client";
import { customers } from "@/db/schema/identity";
import { eq } from "drizzle-orm";
import {
  getCustomerAddress,
  saveCustomerProfile,
} from "@/server/services/customer-profile";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return jsonError("UNAUTHORIZED", "Sign in to view your profile.", 401);
  }
  const address = await getCustomerAddress(session.id);
  const [row] = await getDb()
    .select({ avatarKey: customers.avatarKey })
    .from(customers)
    .where(eq(customers.id, session.id))
    .limit(1);
  return jsonOk({
    customer: {
      ...session,
      avatarUrl: publicAssetUrl(row?.avatarKey),
    },
    address,
  });
}

export async function PATCH(request: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return jsonError("UNAUTHORIZED", "Sign in to update your profile.", 401);
  }
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    landmarkNote?: string;
    lat?: number;
    lng?: number;
  } | null;

  const name = String(body?.name ?? session.name);
  try {
    await saveCustomerProfile(session.id, {
      name,
      landmarkNote: body?.landmarkNote,
      lat: body?.lat,
      lng: body?.lng,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "VALIDATION") {
      return jsonError("VALIDATION", "Name is required.", 400);
    }
    throw e;
  }

  const address = await getCustomerAddress(session.id);
  const [row] = await getDb()
    .select({ avatarKey: customers.avatarKey })
    .from(customers)
    .where(eq(customers.id, session.id))
    .limit(1);
  return jsonOk({
    customer: {
      ...session,
      name: name.trim(),
      avatarUrl: publicAssetUrl(row?.avatarKey),
    },
    address,
  });
}