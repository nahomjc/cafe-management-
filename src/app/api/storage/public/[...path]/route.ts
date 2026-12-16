import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

const ROOT = path.join(process.cwd(), ".storage", "public");

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/** Serves files from `.storage/public` when STORAGE_DRIVER=local. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const env = getServerEnv();
  if (env.STORAGE_DRIVER !== "local") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { path: segments } = await context.params;
  const key = segments.map((s) => decodeURIComponent(s)).join("/");
  if (!key || key.includes("..")) {
    return NextResponse.json({ error: "Bad path" }, { status: 400 });
  }

  const filePath = path.normalize(path.join(ROOT, key));
  if (!filePath.startsWith(ROOT)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const buf = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return new NextResponse(buf, {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}