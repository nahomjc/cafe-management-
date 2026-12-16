import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { ingredients, stockMovements } from "@/db/schema/inventory";
import { requireRole } from "@/lib/auth/session";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminIngredients } from "@/server/admin/queries/inventory";
import { InventoryAdminPanel } from "@/features/inventory/inventory-admin-panel";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminInventoryPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier", "kitchen"], "/admin/inventory");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "name:asc",
    filterKeys: ["low"],
  });
  const { rows, total } = await queryAdminIngredients(params);

  const recentMovements = await getDb()
    .select({
      id: stockMovements.id,
      movement: stockMovements,
      ingredientName: ingredients.name,
    })
    .from(stockMovements)
    .innerJoin(ingredients, eq(ingredients.id, stockMovements.ingredientId))
    .orderBy(desc(stockMovements.createdAt))
    .limit(15);

  return (
    <InventoryAdminPanel
      ingredients={rows.map((r) => ({
        ...r,
        currentStock: String(r.currentStock),
        lowStockThreshold: String(r.lowStockThreshold),
      }))}
      movements={recentMovements.map(({ id, movement, ingredientName }) => ({
        id,
        label: `${ingredientName} · ${movement.type} · ${movement.quantityDelta} → ${movement.balanceAfter}`,
      }))}
      listChrome={
        <>
          <AdminListToolbar
            basePath="/admin/inventory"
            params={params}
            searchPlaceholder="Ingredient name…"
            sortOptions={[
              { value: "name:asc", label: "Name A–Z" },
              { value: "name:desc", label: "Name Z–A" },
              { value: "currentStock:asc", label: "Stock low → high" },
              { value: "currentStock:desc", label: "Stock high → low" },
            ]}
            filters={[
              {
                key: "low",
                label: "Stock",
                options: [{ value: "true", label: "Low only" }],
              },
            ]}
          />
          <AdminListMeta total={total} params={params} />
        </>
      }
      listFooter={
        <AdminPagination basePath="/admin/inventory" params={params} total={total} />
      }
    />
  );
}