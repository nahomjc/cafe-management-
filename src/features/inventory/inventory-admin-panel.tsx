"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormSelect } from "@/components/ui/form-select";
import { Badge } from "@/components/ui/badge";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { RowActions } from "@/components/admin/row-actions";
import { ExampleBadge } from "@/components/ui/example-badge";
import {
  addIngredient,
  adjustStock,
  deleteIngredient,
  saveIngredient,
} from "@/features/inventory/actions";

export type IngredientRow = {
  id: string;
  name: string;
  unit: string;
  currentStock: string;
  lowStockThreshold: string;
  isExample: boolean;
};

export function InventoryAdminPanel({
  ingredients,
  movements,
  listChrome,
  listFooter,
}: {
  ingredients: IngredientRow[];
  movements: { id: string; label: string }[];
  listChrome?: ReactNode;
  listFooter?: ReactNode;
}) {
  const [drawer, setDrawer] = useState<
    { open: false } | { open: true; edit?: IngredientRow }
  >({ open: false });
  const [stockId, setStockId] = useState<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  function confirmDeleteIngredient(id: string, onDone: () => void) {
    confirm({
      title: "Delete this ingredient?",
      description: "It will be archived and hidden from new recipes.",
      onConfirm: async () => {
        const fd = new FormData();
        fd.set("id", id);
        await deleteIngredient(fd);
        onDone();
        toast.success("Ingredient archived");
      },
    });
  }

  return (
    <AdminPage
      title="Inventory"
      description="Stock levels and ingredient costs. Low items are flagged for the dashboard."
      actions={
        <Button size="sm" onClick={() => setDrawer({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Add ingredient
        </Button>
      }
    >
      {listChrome}
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Ingredient</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Level</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {ingredients.map((ing) => {
              const stock = Number(ing.currentStock);
              const low = Number(ing.lowStockThreshold);
              const isLow = stock <= low;
              const pct =
                low > 0 ? Math.min(100, Math.round((stock / (low * 2)) * 100)) : 100;
              return (
                <tr key={ing.id} className="border-b border-border/60">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-medium">
                      {ing.name}
                      {ing.isExample ? <ExampleBadge /> : null}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto px-0 text-xs text-accent"
                      onClick={() => setStockId(ing.id)}
                    >
                      Record movement
                    </Button>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {stock} {ing.unit}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex max-w-[140px] items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      {isLow ? <Badge tone="new">Low</Badge> : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RowActions
                      onEdit={() => setDrawer({ open: true, edit: ing })}
                      onDelete={() => confirmDeleteIngredient(ing.id, () => undefined)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      {listFooter}

      <AdminTableCard>
        <p className="border-b border-border px-4 py-3 text-sm font-semibold">
          Recent movements
        </p>
        <ul className="space-y-1 px-4 py-3 text-xs text-text-muted">
          {movements.map((m) => (
            <li key={m.id}>{m.label}</li>
          ))}
        </ul>
      </AdminTableCard>

      <Sheet
        open={drawer.open}
        onOpenChange={(o) => !o && setDrawer({ open: false })}
        title={drawer.open && drawer.edit ? "Edit ingredient" : "Add ingredient"}
        footer={
          <>
            <Button type="submit" form="inventory-ingredient-form" size="sm" variant="primary">
              Save
            </Button>
            {drawer.open && drawer.edit ? (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (!drawer.open || !drawer.edit) return;
                  const id = drawer.edit.id;
                  confirmDeleteIngredient(id, () => setDrawer({ open: false }));
                }}
              >
                Delete
              </Button>
            ) : null}
          </>
        }
      >
        <form
          id="inventory-ingredient-form"
          className="flex flex-col gap-3"
          action={async (fd) => {
            if (drawer.open && drawer.edit) {
              fd.set("id", drawer.edit.id);
              await saveIngredient(fd);
            } else {
              await addIngredient(fd);
            }
            setDrawer({ open: false });
            toast.success("Saved");
          }}
        >
          <Input name="name" placeholder="Name" defaultValue={drawer.open ? drawer.edit?.name : ""} required />
          <FormSelect
            name="unit"
            defaultValue={drawer.open ? drawer.edit?.unit : "g"}
            options={[
              { value: "g", label: "g" },
              { value: "ml", label: "ml" },
              { value: "pcs", label: "pcs" },
            ]}
          />
          <Input name="currentStock" placeholder="Stock" defaultValue={drawer.open ? drawer.edit?.currentStock : "0"} />
          <Input name="lowStockThreshold" placeholder="Low threshold" defaultValue={drawer.open ? drawer.edit?.lowStockThreshold : "0"} />
        </form>
      </Sheet>

      <Sheet
        open={stockId !== null}
        onOpenChange={(o) => !o && setStockId(null)}
        title="Record stock movement"
        footer={
          stockId ? (
            <Button type="submit" form="inventory-stock-form" size="sm" variant="primary">
              Save
            </Button>
          ) : null
        }
      >
        {stockId ? (
          <form
            id="inventory-stock-form"
            className="flex flex-col gap-3"
            action={async (fd) => {
              fd.set("ingredientId", stockId);
              await adjustStock(fd);
              setStockId(null);
              toast.success("Movement recorded");
            }}
          >
            <FormSelect
              name="type"
              defaultValue="purchase"
              options={[
                { value: "purchase", label: "Restock" },
                { value: "waste", label: "Waste" },
                { value: "adjustment", label: "Adjust ±" },
              ]}
            />
            <Input name="quantity" type="number" step="0.001" placeholder="Quantity" required />
            <Input name="reason" placeholder="Reason" />
          </form>
        ) : null}
      </Sheet>
      {confirmDialog}
    </AdminPage>
  );
}