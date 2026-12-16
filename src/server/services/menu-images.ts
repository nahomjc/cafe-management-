import "server-only";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { getDb } from "@/db/client";
import { menuItems } from "@/db/schema/catalogue";
import { getStorage } from "@/server/storage";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function menuItemImageKey(menuItemId: string) {
  return `menu-items/${menuItemId}/cover.jpg`;
}

export async function persistMenuItemImage(
  menuItemId: string,
  file: File,
): Promise<string> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("INVALID_IMAGE_TYPE");
  }
  if (file.size > MAX_BYTES) throw new Error("IMAGE_TOO_LARGE");

  const input = Buffer.from(await file.arrayBuffer());
  const body = await sharp(input)
    .rotate()
    .resize(900, 900, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  const key = menuItemImageKey(menuItemId);
  const storage = getStorage();

  const [existing] = await getDb()
    .select({ imageKey: menuItems.imageKey })
    .from(menuItems)
    .where(eq(menuItems.id, menuItemId))
    .limit(1);

  await storage.put(key, body, {
    contentType: "image/jpeg",
    visibility: "public",
  });

  if (existing?.imageKey && existing.imageKey !== key) {
    await storage.delete(existing.imageKey).catch(() => undefined);
  }

  await getDb()
    .update(menuItems)
    .set({ imageKey: key, updatedAt: new Date() })
    .where(eq(menuItems.id, menuItemId));

  return key;
}

export async function clearMenuItemImage(menuItemId: string) {
  const [row] = await getDb()
    .select({ imageKey: menuItems.imageKey })
    .from(menuItems)
    .where(eq(menuItems.id, menuItemId))
    .limit(1);
  if (row?.imageKey) {
    await getStorage().delete(row.imageKey).catch(() => undefined);
  }
  await getDb()
    .update(menuItems)
    .set({ imageKey: null, updatedAt: new Date() })
    .where(eq(menuItems.id, menuItemId));
}