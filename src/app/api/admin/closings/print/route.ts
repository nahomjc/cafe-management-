import { requireRole } from "@/lib/auth/session";
import { computeClosingTotals, getOrCreateOpenClosing } from "@/server/services/closings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireRole(["owner", "cashier"], "/admin/closings");
  const url = new URL(request.url);
  const date =
    url.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const open = await getOrCreateOpenClosing(date);
  const live = await computeClosingTotals(date);

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>Closing ${date}</title>
<style>
body{font-family:system-ui;padding:24px;max-width:480px}
h1{font-size:1.25rem} dl{display:grid;grid-template-columns:1fr 1fr;gap:8px}
dt{color:#666;font-size:.875rem} dd{margin:0;font-weight:600}
@media print{button{display:none}}
</style></head><body>
<h1>Barachiel — ${date}</h1>
<p>Status: ${open.status}</p>
<dl>
<dt>Orders</dt><dd>${live.ordersCompleted}</dd>
<dt>Gross</dt><dd>${(live.grossSantim / 100).toFixed(2)} ETB</dd>
<dt>Cash</dt><dd>${(live.cashSantim / 100).toFixed(2)} ETB</dd>
<dt>Telebirr</dt><dd>${(live.telebirrSantim / 100).toFixed(2)} ETB</dd>
<dt>CBE</dt><dd>${(live.cbeSantim / 100).toFixed(2)} ETB</dd>
<dt>Expenses</dt><dd>${(live.expensesSantim / 100).toFixed(2)} ETB</dd>
<dt>Opening float</dt><dd>${(open.openingFloatSantim / 100).toFixed(2)} ETB</dd>
</dl>
<button onclick="window.print()">Print</button>
</body></html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}