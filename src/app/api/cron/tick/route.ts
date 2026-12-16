import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { jsonError, jsonOk } from "@/lib/api/response";
import { authorizeCron } from "@/lib/cron-auth";
import { getSetting } from "@/lib/settings/get-setting";
import {
  escalateDueOffers,
  markStaleRidersOffline,
} from "@/server/services/dispatch";
import { cleanupOldLocations } from "@/server/services/location";

const LOCK_KEY = 8_424_242;

export async function GET(request: Request) {
  return runTick(request);
}

export async function POST(request: Request) {
  return runTick(request);
}

async function runTick(request: Request) {
  if (!authorizeCron(request)) {
    return jsonError("UNAUTHORIZED", "Invalid cron secret", 401);
  }

  const db = getDb();
  const lock = await db.execute(
    sql`SELECT pg_try_advisory_xact_lock(${LOCK_KEY}) AS ok`,
  );
  const ok = (lock[0] as { ok?: boolean } | undefined)?.ok;
  if (!ok) {
    return jsonOk({ skipped: true });
  }

  await escalateDueOffers();
  const ridersOffline = await markStaleRidersOffline();
  const retention = await getSetting("location_retention_days");
  const locationsRemoved = await cleanupOldLocations(retention);

  return jsonOk({
    ridersOffline,
    locationsRemoved,
  });
}