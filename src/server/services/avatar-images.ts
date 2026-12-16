import "server-only";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { getDb } from "@/db/client";
import { customers, users } from "@/db/schema/identity";
import { riders } from "@/db/schema/delivery";
import { getStorage } from "@/server/storage";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export type AvatarTable = "users" | "customers" | "riders";

export function avatarStorageKey(table: AvatarTable, id: string) {
  return `avatars/${table}/${id}.jpg`;
}

async function getExistingKey(
  table: AvatarTable,
  id: string,
): Promise<string | null> {
  const db = getDb();
  if (table === "users") {
    const [row] = await db
      .select({ avatarKey: users.avatarKey })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row?.avatarKey ?? null;
  }
  if (table === "customers") {
    const [row] = await db
      .select({ avatarKey: customers.avatarKey })
      .from(customers)
      .where(eq(customers.id, id))
      .limit(1);
    return row?.avatarKey ?? null;
  }
  const [row] = await db
    .select({ avatarKey: riders.avatarKey })
    .from(riders)
    .where(eq(riders.id, id))
    .limit(1);
  return row?.avatarKey ?? null;
}

async function setKey(table: AvatarTable, id: string, key: string | null) {
  const db = getDb();
  const now = new Date();
  if (table === "users") {
    await db
      .update(users)
      .set({ avatarKey: key, updatedAt: now })
      .where(eq(users.id, id));
    return;
  }
  if (table === "customers") {
    await db
      .update(customers)
      .set({ avatarKey: key, updatedAt: now })
      .where(eq(customers.id, id));
    return;
  }
  await db
    .update(riders)
    .set({ avatarKey: key, updatedAt: now })
    .where(eq(riders.id, id));
}

export async function persistAvatarImage(
  table: AvatarTable,
  id: string,
  file: File,
): Promise<string> {
  if (!ALLOWED.has(file.type)) throw new Error("INVALID_IMAGE_TYPE");
  if (file.size > MAX_BYTES) throw new Error("IMAGE_TOO_LARGE");

  const input = Buffer.from(await file.arrayBuffer());
  const body = await sharp(input)
    .rotate()
    .resize(512, 512, { fit: "cover" })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  const key = avatarStorageKey(table, id);
  const storage = getStorage();
  const existing = await getExistingKey(table, id);

  await storage.put(key, body, {
    contentType: "image/jpeg",
    visibility: "public",
  });

  if (existing && existing !== key) {
    await storage.delete(existing).catch(() => undefined);
  }

  await setKey(table, id, key);
  return key;
}

export async function clearAvatarImage(table: AvatarTable, id: string) {
  const existing = await getExistingKey(table, id);
  if (existing) {
    await getStorage().delete(existing).catch(() => undefined);
  }
  await setKey(table, id, null);
}

export function avatarFromForm(formData: FormData, field = "avatar"): File | null {
  const file = formData.get(field);
  if (file instanceof File && file.size > 0) return file;
  return null;
}