"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string;
  menuItemId: string;
  name: string;
  unitPriceSantim: number;
  optionIds: string[];
  optionLabel: string;
  quantity: number;
  imageUrl?: string | null;
  notes?: string;
};

type CartState = {
  lines: CartLine[];
  addLine: (line: Omit<CartLine, "key">) => void;
  updateQty: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
  count: () => number;
  subtotalSantim: () => number;
};

function lineKey(menuItemId: string, optionIds: string[], notes?: string) {
  return `${menuItemId}:${optionIds.slice().sort().join(",")}:${notes ?? ""}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addLine: (line) => {
        const key = lineKey(line.menuItemId, line.optionIds, line.notes);
        const existing = get().lines.find((l) => l.key === key);
        if (existing) {
          set({
            lines: get().lines.map((l) =>
              l.key === key
                ? {
                    ...l,
                    quantity: l.quantity + line.quantity,
                    imageUrl: l.imageUrl ?? line.imageUrl ?? null,
                  }
                : l,
            ),
          });
        } else {
          set({ lines: [...get().lines, { ...line, key }] });
        }
      },
      updateQty: (key, quantity) => {
        if (quantity < 1) {
          set({ lines: get().lines.filter((l) => l.key !== key) });
          return;
        }
        set({
          lines: get().lines.map((l) =>
            l.key === key ? { ...l, quantity } : l,
          ),
        });
      },
      removeLine: (key) =>
        set({ lines: get().lines.filter((l) => l.key !== key) }),
      clear: () => set({ lines: [] }),
      count: () => get().lines.reduce((s, l) => s + l.quantity, 0),
      subtotalSantim: () =>
        get().lines.reduce(
          (s, l) => s + l.unitPriceSantim * l.quantity,
          0,
        ),
    }),
    { name: "barachiel-cart" },
  ),
);