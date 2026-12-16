"use client";

import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { RowActions } from "@/components/admin/row-actions";
import { formatETB } from "@/lib/money";
import {
  createExpense,
  deleteExpense,
  saveExpense,
} from "@/features/expenses/actions";

export type ExpenseRow = {
  id: string;
  categoryId: string;
  categoryName: string;
  amountSantim: number;
  expenseDate: string;
  note: string | null;
};

export function ExpensesAdminPanel({
  categories,
  expenses: rows,
  today,
  listChrome,
  listFooter,
}: {
  categories: { id: string; name: string }[];
  expenses: ExpenseRow[];
  today: string;
  listChrome?: ReactNode;
  listFooter?: ReactNode;
}) {
  const [drawer, setDrawer] = useState<
    { open: false } | { open: true; edit?: ExpenseRow }
  >({ open: false });
  const [, startTransition] = useTransition();

  return (
    <AdminPage
      title="Expenses"
      description="Operating costs and COGS. Included in profit reports and closings."
      actions={
        <Button size="sm" onClick={() => setDrawer({ open: true })}>
          <Plus className="mr-2 h-4 w-4" />
          Add expense
        </Button>
      }
    >
      {listChrome}
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-border/60">
                <td className="px-4 py-3">
                  <p className="font-medium">{row.categoryName}</p>
                  {row.note ? (
                    <p className="text-xs text-text-muted">{row.note}</p>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-text-muted">{row.expenseDate}</td>
                <td className="px-4 py-3 font-medium">{formatETB(row.amountSantim)}</td>
                <td className="px-4 py-3 text-right">
                  <RowActions
                    onEdit={() => setDrawer({ open: true, edit: row })}
                    onDelete={() =>
                      startTransition(async () => {
                        const fd = new FormData();
                        fd.set("id", row.id);
                        await deleteExpense(fd);
                        toast.success("Expense deleted");
                      })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      {listFooter}

      <Sheet
        open={drawer.open}
        onOpenChange={(o) => !o && setDrawer({ open: false })}
        title={drawer.open && drawer.edit ? "Edit expense" : "Add expense"}
      >
        <form
          className="flex flex-col gap-3"
          action={async (fd) => {
            if (drawer.open && drawer.edit) {
              fd.set("id", drawer.edit.id);
              await saveExpense(fd);
            } else {
              await createExpense(fd);
            }
            setDrawer({ open: false });
            toast.success("Saved");
          }}
        >
          <select
            name="categoryId"
            required
            defaultValue={drawer.open ? drawer.edit?.categoryId : categories[0]?.id}
            className="rounded-[var(--radius-md)] border border-border bg-bg px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Input
            name="amountEtb"
            type="number"
            step="0.01"
            placeholder="Amount ETB"
            defaultValue={
              drawer.open && drawer.edit
                ? (drawer.edit.amountSantim / 100).toFixed(2)
                : undefined
            }
            required
          />
          <Input
            name="expenseDate"
            type="date"
            defaultValue={drawer.open ? drawer.edit?.expenseDate : today}
            required
          />
          <Input name="note" placeholder="Note" defaultValue={drawer.open ? drawer.edit?.note ?? "" : ""} />
          <SubmitButton loadingSkeletonClassName="w-24">Save expense</SubmitButton>
        </form>
      </Sheet>
    </AdminPage>
  );
}