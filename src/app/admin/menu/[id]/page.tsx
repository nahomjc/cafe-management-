import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "@/db/client";
import { ingredients } from "@/db/schema/inventory";
import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { getMenuItemEditor } from "@/server/services/menu-admin";
import { saveRecipeLine } from "@/features/menu/admin-actions";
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
        <form action={saveRecipeLine} className="mt-4 flex flex-col gap-2">
          <input type="hidden" name="menuItemId" value={id} />
          <select
            name="ingredientId"
            required
            className="rounded-[var(--radius-md)] border border-border bg-bg px-3 py-2 text-sm"
          >
            {ingList.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <Input name="quantity" placeholder="Quantity" required />
          <SubmitButton loadingSkeletonClassName="w-28">Add / update line</SubmitButton>
        </form>
      </Card>
    </div>
  );
}