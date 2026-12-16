import "dotenv/config";
import { eq, inArray, like, or } from "drizzle-orm";
import { scriptDb } from "./lib/db";
import { orders } from "../src/db/schema/orders";
import { expenses } from "../src/db/schema/inventory";

const DEMO_NOTE = "DEMO_SEED";

async function main() {
  const { db, sql: pg } = scriptDb();

  const demoOrders = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      or(
        like(orders.customerName, "Demo Customer%"),
        eq(orders.notes, DEMO_NOTE),
      ),
    );

  if (demoOrders.length > 0) {
    await db.delete(orders).where(
      inArray(
        orders.id,
        demoOrders.map((o) => o.id),
      ),
    );
  }

  const exp = await db.delete(expenses).where(eq(expenses.note, DEMO_NOTE));

  console.log(
    `Purged ${demoOrders.length} demo orders and related rows (cascade). Expense rows affected.`,
  );
  void exp;
  await pg.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});