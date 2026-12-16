"use client";

import { useEffect, useState, useTransition } from "react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { submitPosSale } from "@/features/pos/actions";

type MenuItem = {
  id: string;
  nameEn: string;
  priceSantim: number;
  isAvailable: boolean;
};

type Line = {
  menuItemId: string;
  quantity: number;
  optionIds: string[];
};

export function PosPanel() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [type, setType] = useState<"dine_in" | "takeaway">("dine_in");
  const [pending, start] = useTransition();

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((j) => setItems(j.data?.items ?? []));
  }, []);

  function add(menuItemId: string) {
    setLines((prev) => {
      const ex = prev.find(
        (l) =>
          l.menuItemId === menuItemId && l.optionIds.length === 0,
      );
      if (ex) {
        return prev.map((l) =>
          l.menuItemId === menuItemId && l.optionIds.length === 0
            ? { ...l, quantity: l.quantity + 1 }
            : l,
        );
      }
      return [...prev, { menuItemId, quantity: 1, optionIds: [] }];
    });
  }

  const subtotal = lines.reduce((s, line) => {
    const item = items.find((i) => i.id === line.menuItemId);
    return s + (item?.priceSantim ?? 0) * line.quantity;
  }, 0);

  function checkout() {
    if (lines.length === 0) return;
    start(async () => {
      const result = await submitPosSale({
        type,
        lines,
        customerName: "Walk-in",
      });
      toast.success(`Sale #${result.orderNumber} completed`);
      setLines([]);
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <section>
        <div className="mb-3 flex gap-2">
          {(["dine_in", "takeaway"] as const).map((t) => (
            <Button
              key={t}
              size="lg"
              variant={type === t ? "primary" : "outline"}
              onClick={() => setType(t)}
            >
              {t.replace("_", " ")}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {items.map((item) => (
            <Button
              key={item.id}
              variant="outline"
              className="h-auto min-h-[88px] flex-col py-4 text-left"
              disabled={!item.isAvailable}
              onClick={() => add(item.id)}
            >
              <span className="font-semibold">{item.nameEn}</span>
              <span className="text-accent">{formatETB(item.priceSantim)}</span>
            </Button>
          ))}
        </div>
      </section>
      <Card className="sticky top-4 h-fit">
        <CardTitle>Cart</CardTitle>
        <ul className="mt-3 space-y-2 text-sm">
          {lines.map((line, i) => {
            const item = items.find((m) => m.id === line.menuItemId);
            return (
              <li key={i}>
                {line.quantity}× {item?.nameEn}{" "}
                {formatETB((item?.priceSantim ?? 0) * line.quantity)}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xl font-bold">{formatETB(subtotal)}</p>
        <Button
          className="mt-4 w-full"
          size="lg"
          loading={pending}
          disabled={lines.length === 0}
          loadingSkeletonClassName="w-32"
          onClick={() => checkout()}
        >
          Complete cash sale
        </Button>
      </Card>
    </div>
  );
}