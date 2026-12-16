import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";

export async function GET() {
  try {
    await getDb().execute(sql`select 1 as ok`);
    return NextResponse.json({ data: { ok: true, postgres: true } });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Database unavailable";
    return NextResponse.json(
      { error: { code: "DB_UNAVAILABLE", message } },
      { status: 503 },
    );
  }
}