import "dotenv/config";
import { eq, like } from "drizzle-orm";
import { nanoid } from "nanoid";
import { scriptDb } from "./lib/db";
import { menuItems } from "../src/db/schema/catalogue";
import { users } from "../src/db/schema/identity";
import {
  expenseCategories,
  expenses,
} from "../src/db/schema/inventory";
import {
  orders,
  orderItems,
  payments,
} from "../src/db/schema/orders";
import { ratings } from "../src/db/schema/misc";
import { riders } from "../src/db/schema/delivery";

const DEMO_NOTE = "DEMO_SEED";

async function main() {
  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--allow-production")
  ) {
    throw new Error(
      "Refusing demo seed in production (use db:seed:minimal for prod).",
    );
  }

  const { db, sql: pg } = scriptDb();

  console.warn(
    "\n*** DEMO DATA: customers named Demo Customer N — run pnpm db:purge-demo to remove. ***\n",
  );

  const existing = await db
    .select({ id: orders.id })
    .from(orders)
    .where(like(orders.customerName, "Demo Customer%"))
    .limit(1);
  if (existing.length > 0 && !process.argv.includes("--force")) {
    console.log("Demo orders already present; pass --force to add more.");
    await pg.end();
    return;
  }

  const items = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.isActive, true))
    .limit(20);
  if (items.length === 0) {
    throw new Error("No menu items — run pnpm db:seed first.");
  }

  const [owner] = await db
    .select()
    .from(users)
    .where(eq(users.username, "owner"))
    .limit(1);
  if (!owner) throw new Error("Owner user missing — run pnpm db:seed first.");

  const [cafeRider] = await db
    .select()
    .from(riders)
    .where(eq(riders.type, "cafe_bike"))
    .limit(1);

  const now = Date.now();
  let customerN = 1;

  for (let day = 13; day >= 0; day--) {
    const ordersThisDay = 4 + (day % 4);
    for (let i = 0; i < ordersThisDay; i++) {
      const item = items[(day + i) % items.length]!;
      const qty = 1 + (i % 2);
      const lineTotal = item.priceSantim * qty;
      const isDelivery = (day + i) % 5 === 0;
      const deliveryFee = isDelivery ? 3000 : 0;
      const total = lineTotal + deliveryFee;
      const placedAt = new Date(
        now - day * 86_400_000 - (ordersThisDay - i) * 3_600_000,
      );
      const completedAt = new Date(placedAt.getTime() + 45 * 60_000);
      const name = `Demo Customer ${customerN++}`;

      const [order] = await db
        .insert(orders)
        .values({
          publicToken: nanoid(32),
          source: "web",
          type: isDelivery ? "delivery" : "takeaway",
          status: "completed",
          customerName: name,
          customerPhone: `+25190000${String(10000 + customerN).slice(-5)}`,
          notes: DEMO_NOTE,
          subtotalSantim: lineTotal,
          deliveryFeeSantim: deliveryFee,
          discountSantim: 0,
          totalSantim: total,
          acceptedAt: new Date(placedAt.getTime() + 5 * 60_000),
          readyAt: new Date(placedAt.getTime() + 25 * 60_000),
          completedAt,
          createdAt: placedAt,
          updatedAt: completedAt,
        })
        .returning({ id: orders.id });

      if (!order) continue;

      await db.insert(orderItems).values({
        orderId: order.id,
        menuItemId: item.id,
        nameSnapshot: item.nameEn,
        unitPriceSantim: item.priceSantim,
        quantity: qty,
        lineTotalSantim: lineTotal,
        optionsSnapshot: [],
      });

      const payMethod =
        i % 3 === 0 ? "telebirr" : i % 3 === 1 ? "cbe" : "cash";
      await db.insert(payments).values({
        orderId: order.id,
        method: payMethod,
        intentMethod: payMethod,
        status: payMethod === "cash" ? "collected" : "verified",
        amountDueSantim: total,
        collectedAmountSantim: total,
        collectedAt: completedAt,
        verifiedAt: payMethod !== "cash" ? completedAt : null,
        verifiedBy: payMethod !== "cash" ? owner.id : null,
        transferReference:
          payMethod !== "cash" ? `DEMO-${order.id.slice(0, 8)}` : null,
      });

      if ((day + i) % 2 === 0) {
        await db.insert(ratings).values({
          orderId: order.id,
          stars: 3 + ((day + i) % 3),
          comment: "Demo rating",
          deliveryStars: isDelivery ? 4 : null,
          riderId: isDelivery ? cafeRider?.id ?? null : null,
        });
      }
    }
  }

  const categories = await db.select().from(expenseCategories).limit(3);
  for (let day = 0; day < 14; day += 3) {
    const cat = categories[day % categories.length];
    if (!cat) continue;
    const expenseDate = new Date(now - day * 86_400_000)
      .toISOString()
      .slice(0, 10);
    await db.insert(expenses).values({
      categoryId: cat.id,
      amountSantim: 5_000 + day * 500,
      expenseDate,
      vendor: "Demo vendor",
      note: DEMO_NOTE,
      createdBy: owner.id,
    });
  }

  console.log(`Demo seed complete (~${customerN - 1} orders).`);
  await pg.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});