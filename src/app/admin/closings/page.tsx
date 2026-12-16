import { requireRole } from "@/lib/auth/session";
import { formatETB } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  computeClosingTotals,
  getOrCreateOpenClosing,
  listClosings,
} from "@/server/services/closings";
import { runCloseDay } from "@/features/closings/actions";
import { toCsv } from "@/lib/reports/csv";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default async function AdminClosingsPage() {
  await requireRole(["owner", "cashier"], "/admin/closings");
  const date = todayIso();
  const open = await getOrCreateOpenClosing(date);
  const live = await computeClosingTotals(date);
  const history = await listClosings();

  const csv = toCsv(
    history.map((r) => {
      const t = r.totals as {
        grossSantim?: number;
        cashSantim?: number;
        expensesSantim?: number;
      };
      return {
        date: r.businessDate,
        status: r.status,
        gross: (t.grossSantim ?? 0) / 100,
        cash: (t.cashSantim ?? 0) / 100,
        expenses: (t.expensesSantim ?? 0) / 100,
      };
    }),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          End of day
        </h1>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <a
              href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
              download={`closings-${date}.csv`}
            >
              Export CSV
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`/api/admin/closings/print?date=${date}`} target="_blank">
              Print snapshot
            </a>
          </Button>
        </div>
      </div>

      <Card className="print:block">
        <CardTitle>Today ({date})</CardTitle>
        <Badge tone={open.status === "open" ? "new" : "muted"} className="mt-2">
          {open.status}
        </Badge>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-text-muted">Completed orders</dt>
            <dd>{live.ordersCompleted}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Gross sales</dt>
            <dd>{formatETB(live.grossSantim)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Cash collected</dt>
            <dd>{formatETB(live.cashSantim)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Expenses</dt>
            <dd>{formatETB(live.expensesSantim)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Opening float</dt>
            <dd>{formatETB(open.openingFloatSantim)}</dd>
          </div>
        </dl>
      </Card>

      {open.status === "open" && (
        <Card>
          <CardTitle>Close day</CardTitle>
          <form action={runCloseDay} className="mt-3 flex flex-col gap-2">
            <input type="hidden" name="businessDate" value={date} />
            <label className="text-sm">
              Counted cash in drawer (ETB)
              <Input name="countedCashSantim" type="number" step="0.01" required />
            </label>
            <Input name="notes" placeholder="Notes (optional)" />
            <SubmitButton loadingSkeletonClassName="w-32">Close & snapshot</SubmitButton>
          </form>
        </Card>
      )}

      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">Recent closings</h2>
        {history.map((r) => (
          <Card key={r.id}>
            <div className="flex justify-between gap-2">
              <span>{r.businessDate}</span>
              <Badge tone="muted">{r.status}</Badge>
            </div>
            {r.countedCashSantim != null && (
              <p className="text-sm text-text-muted">
                Counted {formatETB(r.countedCashSantim)}
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}