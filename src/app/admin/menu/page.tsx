import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories } from "@/db/schema/catalogue";
import { requireRole } from "@/lib/auth/session";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminMenuItems } from "@/server/admin/queries/menu-items";
import { MenuAdminPanel } from "@/features/menu/menu-admin-panel";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminMenuPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier", "kitchen"], "/admin/menu");
  const sp = await searchParams;
  const tabRaw = sp.tab;
  const tab =
    (Array.isArray(tabRaw) ? tabRaw[0] : tabRaw) === "categories"
      ? "categories"
      : "items";
  const view =
    (typeof sp.view === "string" ? sp.view : sp.view?.[0]) === "compact"
      ? "compact"
      : "cards";
  const listExtras =
    view === "compact"
      ? ({ tab: "items", view: "compact" } as const)
      : ({ tab: "items", view: "cards" } as const);
  const params = parseAdminListParams(sp, {
    defaultSort: "nameEn:asc",
    filterKeys: ["categoryId", "available"],
  });
  const cats = await getDb()
    .select({ id: categories.id, nameEn: categories.nameEn, slug: categories.slug })
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.sortOrder));

  const { rows, total } = await queryAdminMenuItems(params);

  const itemsTabQuery = new URLSearchParams();
  itemsTabQuery.set("tab", "items");
  if (view === "compact") itemsTabQuery.set("view", "compact");
  if (params.q) itemsTabQuery.set("q", params.q);
  if (params.page > 1) itemsTabQuery.set("page", String(params.page));
  if (params.sort) itemsTabQuery.set("sort", params.sort);
  for (const [k, v] of Object.entries(params.filters)) {
    if (v) itemsTabQuery.set(k, v);
  }

  return (
    <MenuAdminPanel
      categories={cats}
      items={rows}
      activeTab={tab}
      itemsTabQuery={itemsTabQuery.toString()}
      listChrome={
        <>
          <AdminListToolbar
            basePath="/admin/menu"
            params={params}
            queryExtras={listExtras}
            searchPlaceholder="Item name…"
            sortOptions={[
              { value: "nameEn:asc", label: "Name A–Z" },
              { value: "priceSantim:asc", label: "Price low → high" },
              { value: "priceSantim:desc", label: "Price high → low" },
              { value: "sortOrder:asc", label: "Menu order" },
            ]}
            filters={[
              {
                key: "categoryId",
                label: "Category",
                options: cats.map((c) => ({ value: c.id, label: c.nameEn })),
              },
              {
                key: "available",
                label: "Available",
                options: [
                  { value: "true", label: "Yes" },
                  { value: "false", label: "86'd" },
                ],
              },
            ]}
          />
          <AdminListMeta total={total} params={params} />
        </>
      }
      listFooter={
        <AdminPagination
          basePath="/admin/menu"
          params={params}
          total={total}
          queryExtras={listExtras}
        />
      }
    />
  );
}