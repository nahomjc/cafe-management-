import "server-only";
import { getStorage } from "@/server/storage";

/** Public URL for a stored object key (R2 public domain or local API). */
export function publicAssetUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  return getStorage().publicUrl(key);
}