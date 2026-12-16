import "server-only";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb } from "@/db/client";
import { categories, menuItems, menuItemOptions } from "@/db/schema/catalogue";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";

async function loadPublicMenu() {
  const db = getDb();
  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(categories.sortOrder);

  const items = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.isActive, true))
    .orderBy(menuItems.sortOrder);

  const options = await db.select().from(menuItemOptions);
  const byItem = new Map<string, typeof options>();
  for (const o of options) {
    const list = byItem.get(o.menuItemId) ?? [];
    list.push(o);
    byItem.set(o.menuItemId, list);
  }

  return {
    categories: cats,
    items: items.map((i) => ({
      ...i,
      imageUrl: publicAssetUrl(i.imageKey),
      options: byItem.get(i.id) ?? [],
    })),
  };
}

export const getCachedPublicMenu = unstable_cache(
  loadPublicMenu,
  ["public-menu-v1"],
  { revalidate: 60, tags: ["menu"] },
);