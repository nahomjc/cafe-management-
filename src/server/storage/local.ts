import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { StorageDriver, StorageVisibility } from "./types";

const ROOT = path.join(process.cwd(), ".storage");

function resolvePath(key: string, visibility: StorageVisibility) {
  const safe = key.replace(/(\.\.|^\/+)/g, "");
  return path.join(ROOT, visibility, safe);
}

export const localStorageDriver: StorageDriver = {
  name: "local",
  async put(key, body, { visibility }) {
    const full = resolvePath(key, visibility);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, body);
  },
  async getSignedUrl(key) {
    return `file://${resolvePath(key, "private")}`;
  },
  publicUrl(key) {
    const segments = key.split("/").map((s) => encodeURIComponent(s)).join("/");
    return `/api/storage/public/${segments}`;
  },
  async delete(key) {
    const pub = resolvePath(key, "public");
    const priv = resolvePath(key, "private");
    await Promise.allSettled([
      fs.unlink(pub),
      fs.unlink(priv),
    ]);
  },
};