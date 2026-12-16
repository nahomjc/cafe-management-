import { NextResponse } from "next/server";
import { getStorage } from "@/server/storage";

export async function GET() {
  try {
    const storage = getStorage();
    const key = `healthchecks/${Date.now()}.txt`;
    const body = Buffer.from("barachiel-storage-ok", "utf8");
    await storage.put(key, body, {
      contentType: "text/plain",
      visibility: "private",
    });
    await storage.getSignedUrl(key, 60);
    await storage.delete(key);
    return NextResponse.json({
      data: { ok: true, driver: storage.name },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Storage unavailable";
    return NextResponse.json(
      { error: { code: "STORAGE_UNAVAILABLE", message } },
      { status: 503 },
    );
  }
}