"use client";

import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveRecipeLine } from "@/features/menu/admin-actions";

export function RecipeLineForm({
  menuItemId,
  ingredients,
}: {
  menuItemId: string;
  ingredients: { id: string; name: string }[];
}) {
  return (
    <form action={saveRecipeLine} className="mt-4 flex flex-col gap-2">
      <input type="hidden" name="menuItemId" value={menuItemId} />
      <FormSelect
        name="ingredientId"
        required
        placeholder="Ingredient"
        options={ingredients.map((i) => ({ value: i.id, label: i.name }))}
        defaultValue={ingredients[0]?.id ?? ""}
      />
      <Input name="quantity" placeholder="Quantity" required />
      <SubmitButton loadingSkeletonClassName="w-28">Add / update line</SubmitButton>
    </form>
  );
}