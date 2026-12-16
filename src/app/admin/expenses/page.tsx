import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { expenseCategories } from "@/db/schema/inventory";
import { requireRole } from "@/lib/auth/session";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminExpenses } from "@/server/admin/queries/expenses";
import { ExpensesAdminPanel } from "@/features/expenses/expenses-admin-panel";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminExpensesPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/expenses");
  const db = getDb();
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "expenseDate:desc",
    filterKeys: ["categoryId"],
  });
  const categories = await db
    .select({ id: expenseCategories.id, name: expenseCategories.name })
    .from(expenseCategories)
    .where(eq(expenseCategories.isActive, true));

  const { rows, total } = await queryAdminExpenses(params);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <ExpensesAdminPanel
      categories={categories}
      today={today}
      expenses={rows}
      listChrome={
        <>
          <AdminListToolbar
            basePath="/admin/expenses"
            params={params}
            searchPlaceholder="Note contains…"
            sortOptions={[
              { value: "expenseDate:desc", label: "Newest date" },
              { value: "expenseDate:asc", label: "Oldest date" },
              { value: "amountSantim:desc", label: "Amount high → low" },
              { value: "amountSantim:asc", label: "Amount low → high" },
            ]}
            filters={[
              {
                key: "categoryId",
                label: "Category",
                options: categories.map((c) => ({ value: c.id, label: c.name })),
              },
            ]}
          />
          <AdminListMeta total={total} params={params} />
        </>
      }
      listFooter={
        <AdminPagination basePath="/admin/expenses" params={params} total={total} />
      }
    />
  );
}