import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "@/db/client";
import { ingredients } from "@/db/schema/inventory";
import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getMenuItemEditor } from "@/server/services/menu-admin";
import { RecipeLineForm } from "@/features/menu/recipe-line-form";
import { ExampleBadge } from "@/components/ui/example-badge";

export default async function MenuItemRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["owner"], "/admin/menu");
  const { id } = await params;
  const data = await getMenuItemEditor(id);
  if (!data) notFound();

  const ingList = await getDb()
    .select()
    .from(ingredients)
    .where(eq(ingredients.isActive, true))
    .orderBy(asc(ingredients.name));

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/menu">← Menu</Link>
      </Button>
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        {data.item.nameEn}{" "}
        {data.item.isExample && <ExampleBadge />}
      </h1>
      <p>{formatETB(data.item.priceSantim)}</p>
      <Card>
        <CardTitle>Recipe</CardTitle>
        <ul className="mt-2 text-sm">
          {data.recipeRows.map((r) => (
            <li key={r.recipe.id}>
              {r.ingredientName}: {r.recipe.quantity} {r.ingredientUnit}
            </li>
          ))}
        </ul>
        <RecipeLineForm
          menuItemId={id}
          ingredients={ingList.map((i) => ({ id: i.id, name: i.name }))}
        />
      </Card>
    </div>
  );
}