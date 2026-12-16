import "server-only";
import { getDb } from "@/db/client";
import { settings } from "@/db/schema/misc";
import {
  SETTINGS_DEFAULTS,
  type SettingsKey,
} from "@/lib/settings/defaults";

let cache: Partial<typeof SETTINGS_DEFAULTS> | null = null;
let cacheAt = 0;
const TTL_MS = 30_000;

export async function getSetting<K extends SettingsKey>(
  key: K,
): Promise<(typeof SETTINGS_DEFAULTS)[K]> {
  const now = Date.now();
  if (!cache || now - cacheAt > TTL_MS) {
    const rows = await getDb().select().from(settings);
    const merged = { ...SETTINGS_DEFAULTS };
    for (const row of rows) {
      const k = row.key as SettingsKey;
      if (k in merged) {
        (merged as Record<string, unknown>)[k] = row.value;
      }
    }
    cache = merged;
    cacheAt = now;
  }
  return (cache as typeof SETTINGS_DEFAULTS)[key];
}

export async function getAllSettings(): Promise<typeof SETTINGS_DEFAULTS> {
  const rows = await getDb().select().from(settings);
  const merged = { ...SETTINGS_DEFAULTS };
  for (const row of rows) {
    const k = row.key as SettingsKey;
    if (k in merged) {
      (merged as Record<string, unknown>)[k] = row.value;
    }
  }
  return merged;
}

export function invalidateSettingsCache() {
  cache = null;
}

export async function setSetting(
  key: SettingsKey,
  value: unknown,
  updatedBy?: string,
) {
  await getDb()
    .insert(settings)
    .values({
      key,
      value,
      updatedBy: updatedBy ?? null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedBy: updatedBy ?? null, updatedAt: new Date() },
    });
  invalidateSettingsCache();
}