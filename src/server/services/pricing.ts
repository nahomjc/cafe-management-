import "server-only";
import { inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { menuItems, menuItemOptions } from "@/db/schema/catalogue";

export type CartLineInput = {
  menuItemId: string;
  quantity: number;
  optionIds: string[];
  notes?: string;
};

export type PricedLine = {
  menuItemId: string;
  nameSnapshot: string;
  unitPriceSantim: number;
  optionsSnapshot: {
    optionId: string;
    group: string;
    name: string;
    priceDelta: number;
  }[];
  quantity: number;
  lineTotalSantim: number;
  notes?: string;
};

export async function priceCart(lines: CartLineInput[]): Promise<{
  lines: PricedLine[];
  subtotalSantim: number;
}> {
  if (lines.length === 0) {
    return { lines: [], subtotalSantim: 0 };
  }

  const itemIds = [...new Set(lines.map((l) => l.menuItemId))];
  const items = await getDb()
    .select()
    .from(menuItems)
    .where(inArray(menuItems.id, itemIds));

  const itemMap = new Map(items.map((i) => [i.id, i]));
  const optionIds = [
    ...new Set(lines.flatMap((l) => l.optionIds)),
  ];
  const options =
    optionIds.length > 0
      ? await getDb()
          .select()
          .from(menuItemOptions)
          .where(inArray(menuItemOptions.id, optionIds))
      : [];
  const optionMap = new Map(options.map((o) => [o.id, o]));

  const priced: PricedLine[] = [];

  for (const line of lines) {
    const item = itemMap.get(line.menuItemId);
    if (!item || !item.isActive || !item.isAvailable) {
      throw new Error(`ITEM_UNAVAILABLE:${line.menuItemId}`);
    }
    const snaps: PricedLine["optionsSnapshot"] = [];
    let unit = item.priceSantim;
    for (const oid of line.optionIds) {
      const opt = optionMap.get(oid);
      if (!opt || opt.menuItemId !== item.id) {
        throw new Error(`OPTION_INVALID:${oid}`);
      }
      unit += opt.priceDeltaSantim;
      snaps.push({
        optionId: opt.id,
        group: opt.groupNameEn,
        name: opt.nameEn,
        priceDelta: opt.priceDeltaSantim,
      });
    }
    const qty = line.quantity;
    if (qty < 1) throw new Error("QUANTITY_INVALID");
    const lineTotal = unit * qty;
    priced.push({
      menuItemId: item.id,
      nameSnapshot: item.nameEn,
      unitPriceSantim: unit,
      optionsSnapshot: snaps,
      quantity: qty,
      lineTotalSantim: lineTotal,
      notes: line.notes,
    });
  }

  const subtotalSantim = priced.reduce((s, l) => s + l.lineTotalSantim, 0);
  return { lines: priced, subtotalSantim };
}