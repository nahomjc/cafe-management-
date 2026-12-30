"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ArrowRight, MapPin, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { CategoryChips } from "@/components/customer/category-chips";
import {
  PortalMenuCard,
  type PortalMenuItem,
} from "@/components/portal/portal-menu-card";
import { Button } from "@/components/ui/button";
import {
  CategoryChipsSkeleton,
  MenuListSkeleton,
} from "@/components/ui/loading-skeletons";
import { formatETB } from "@/lib/money";
import {
  readPortalOrderContext,
  savePortalOrderContext,
  tableFromQuery,
} from "@/lib/portal-order-context";
import { useCartStore } from "@/features/cart/store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type MenuOption = {
  id: string;
  groupNameEn: string;
  nameEn: string;
  priceDeltaSantim: number;
};

type MenuItem = PortalMenuItem & {
  categoryId: string;
  options: MenuOption[];
};

type MenuCategory = {
  id: string;
  nameEn: string;
  slug: string;
};

function useCartCount() {
  return useSyncExternalStore(
    (onStoreChange) => useCartStore.subscribe(onStoreChange),
    () => useCartStore.getState().count(),
    () => 0,
  );
}

function useCartSubtotal() {
  return useSyncExternalStore(
    (onStoreChange) => useCartStore.subscribe(onStoreChange),
    () => useCartStore.getState().subtotalSantim(),
    () => 0,
  );
}

export function PortalMenuPage() {
  const search = useSearchParams();
  const categorySlug = search.get("category");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<MenuItem | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [orderMode, setOrderMode] = useState<"dine_in" | "takeaway">("dine_in");
  const [tableLabel, setTableLabel] = useState<string | undefined>();

  const addLine = useCartStore((s) => s.addLine);
  const cartCount = useCartCount();
  const subtotal = useCartSubtotal();

  useEffect(() => {
    const table = tableFromQuery(search);
    const mode = table ? "dine_in" : readPortalOrderContext()?.orderType ?? "dine_in";
    setOrderMode(mode);
    setTableLabel(table ?? readPortalOrderContext()?.tableNumber);
    savePortalOrderContext({
      source: "qr_menu",
      orderType: mode,
      tableNumber: table,
    });
  }, [search]);

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((j) => {
        setItems(j.data?.items ?? []);
        setCategories(
          (j.data?.categories ?? []).map((c: MenuCategory) => ({
            id: c.id,
            nameEn: c.nameEn,
            slug: c.slug,
          })),
        );
      })
      .finally(() => setLoading(false));
  }, []);

  function setFulfillment(mode: "dine_in" | "takeaway") {
    setOrderMode(mode);
    savePortalOrderContext({
      source: "qr_menu",
      orderType: mode,
      tableNumber: mode === "dine_in" ? tableLabel : undefined,
    });
  }

  const visibleItems = useMemo(() => {
    if (!categorySlug) return items;
    const cat = categories.find((c) => c.slug === categorySlug);
    if (!cat) return items;
    return items.filter((i) => i.categoryId === cat.id);
  }, [items, categories, categorySlug]);

  const sections = useMemo(() => {
    if (categorySlug) return null;
    return categories
      .map((cat) => ({
        ...cat,
        items: items.filter((i) => i.categoryId === cat.id),
      }))
      .filter((s) => s.items.length > 0);
  }, [items, categories, categorySlug]);

  function openPicker(item: MenuItem) {
    if (!item.isAvailable) return;
    if (item.options.length === 0) {
      addLine({
        menuItemId: item.id,
        name: item.nameEn,
        unitPriceSantim: item.priceSantim,
        optionIds: [],
        optionLabel: "",
        quantity: 1,
        imageUrl: item.imageUrl ?? null,
      });
      toast.success("Added to cart");
      return;
    }
    setPicker(item);
    setSelected([]);
  }

  function confirmPicker() {
    if (!picker) return;
    const opts = picker.options.filter((o) => selected.includes(o.id));
    const extra = opts.reduce((s, o) => s + o.priceDeltaSantim, 0);
    const label = opts.map((o) => o.nameEn).join(", ");
    addLine({
      menuItemId: picker.id,
      name: picker.nameEn,
      unitPriceSantim: picker.priceSantim + extra,
      optionIds: opts.map((o) => o.id),
      optionLabel: label,
      quantity: 1,
      imageUrl: picker.imageUrl ?? null,
    });
    toast.success("Added to cart");
    setPicker(null);
  }

  function toggleOption(id: string, group: string) {
    setSelected((prev) => {
      const inGroup =
        picker?.options.filter((o) => o.groupNameEn === group) ?? [];
      const withoutGroup = prev.filter(
        (pid) => !inGroup.some((o) => o.id === pid),
      );
      if (prev.includes(id)) return withoutGroup;
      return [...withoutGroup, id];
    });
  }

  const groups = picker
    ? [...new Set(picker.options.map((o) => o.groupNameEn))]
    : [];

  const heroTitle = tableLabel
    ? `Table ${tableLabel}`
    : orderMode === "dine_in"
      ? "Dine with us"
      : "Order to go";

  const heroSubtitle = tableLabel
    ? "Tap items to add — we’ll bring them to you."
    : "Scan menu · order in seconds · pay at pickup or table.";

  return (
    <div className="portal-menu-root relative min-h-dvh overflow-x-clip bg-bg pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))]">
      <div
        className="portal-menu-aurora pointer-events-none absolute inset-x-0 top-0 h-[min(52vh,420px)]"
        aria-hidden
      />

      <header
        className="sticky top-0 z-50 border-b border-border/50 bg-bg/80 backdrop-blur-xl"
        style={{ paddingTop: "max(0px, env(safe-area-inset-top))" }}
      >
        <div className="mx-auto flex h-14 w-full max-w-lg items-center justify-between gap-3 px-4 lg:max-w-4xl">
          <BrandLockup href="/m" variant="full" wordmarkVisibility="always" />
          {cartCount > 0 ? (
            <Link
              href="/cart"
              className="flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount}
            </Link>
          ) : (
            <span className="rounded-full border border-border/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-text-subtle">
              QR menu
            </span>
          )}
        </div>
      </header>

      <section className="relative mx-auto w-full max-w-lg px-4 pt-6 lg:max-w-4xl">
        <div className="portal-menu-hero relative overflow-hidden rounded-[2rem] border border-border/60 px-5 py-6 shadow-[0_16px_40px_rgba(74,54,38,0.1)]">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/15 blur-3xl" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            Barachiel Coffee
          </p>
          <h1 className="font-display mt-2 text-3xl font-medium tracking-tight">
            {heroTitle}
          </h1>
          <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-text-muted">
            {heroSubtitle}
          </p>

          {!tableLabel ? (
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setFulfillment("dine_in")}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] px-3 py-2.5 text-xs font-semibold transition",
                  orderMode === "dine_in"
                    ? "bg-[#1c1612] text-white shadow-lg"
                    : "bg-surface-2 text-text-muted",
                )}
              >
                <UtensilsCrossed className="h-4 w-4" />
                Dine in
              </button>
              <button
                type="button"
                onClick={() => setFulfillment("takeaway")}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] px-3 py-2.5 text-xs font-semibold transition",
                  orderMode === "takeaway"
                    ? "bg-[#1c1612] text-white shadow-lg"
                    : "bg-surface-2 text-text-muted",
                )}
              >
                <MapPin className="h-4 w-4" />
                Takeaway
              </button>
            </div>
          ) : null}
        </div>

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] text-text-subtle">
          Scroll categories · tap <span className="font-semibold text-accent">+</span>{" "}
          to add
        </p>
      </section>

      <div
        className="sticky z-40 mx-auto w-full max-w-lg px-4 py-4 lg:max-w-4xl"
        style={{ top: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}
      >
        <div className="rounded-[1.75rem] border border-border/60 bg-surface/90 p-2 shadow-[0_8px_24px_rgba(74,54,38,0.08)] backdrop-blur-md">
          {loading ? (
            <CategoryChipsSkeleton variant="strip" />
          ) : (
            <CategoryChips
              categories={categories}
              activeSlug={categorySlug}
              baseHref="/m"
              appearance="circles"
            />
          )}
        </div>
      </div>

      <main className="mx-auto w-full max-w-lg px-4 lg:max-w-4xl">
        {loading ? (
          <MenuListSkeleton />
        ) : categorySlug ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {visibleItems.map((item, i) => (
              <li
                key={item.id}
                className="portal-menu-reveal"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <PortalMenuCard item={item} onQuickAdd={() => openPicker(item)} />
              </li>
            ))}
          </ul>
        ) : sections ? (
          <div className="flex flex-col gap-8 pb-4">
            {sections.map((section) => (
              <section key={section.id} id={`cat-${section.slug}`}>
                <div className="mb-3 flex items-end justify-between gap-2">
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                    {section.nameEn}
                  </h2>
                  <Link
                    href={`/m?category=${encodeURIComponent(section.slug)}`}
                    className="text-xs font-medium text-accent"
                  >
                    See all
                  </Link>
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {section.items.slice(0, 4).map((item) => (
                    <li key={item.id}>
                      <PortalMenuCard
                        item={item}
                        onQuickAdd={() => openPicker(item)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : null}

        <p className="mt-10 text-center text-xs text-text-subtle">
          <Link href="/" className="text-accent hover:underline">
            Open full app
          </Link>
          {" · "}
          Wi‑Fi orders sync to our kitchen instantly
        </p>
      </main>

      <div
        className={cn(
          "portal-cart-dock fixed inset-x-0 z-50 px-4 transition duration-300",
          cartCount > 0
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0",
        )}
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex w-full max-w-lg items-center gap-3 rounded-[1.75rem] border border-border/70 bg-surface/95 p-3 shadow-[0_16px_40px_rgba(74,54,38,0.16)] backdrop-blur-xl lg:max-w-4xl">
          <div className="min-w-0 flex-1 pl-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-subtle">
              Your order
            </p>
            <p className="truncate text-sm font-semibold">
              {cartCount} item{cartCount === 1 ? "" : "s"} ·{" "}
              <span className="text-accent">{formatETB(subtotal)}</span>
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="shrink-0 gap-2 rounded-full bg-[#1c1612] px-5 text-white hover:bg-[#2a2420]"
          >
            <Link href="/checkout">
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {picker ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 pb-8 backdrop-blur-sm">
          <div className="max-h-[75vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-border bg-surface p-5 shadow-[0_24px_60px_rgba(74,54,38,0.2)]">
            <p className="font-[family-name:var(--font-heading)] text-lg font-semibold">
              {picker.nameEn}
            </p>
            <p className="text-sm text-text-muted">Choose options</p>
            {groups.map((g) => (
              <div key={g} className="mt-4">
                <p className="text-xs font-medium uppercase text-text-subtle">{g}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {picker.options
                    .filter((o) => o.groupNameEn === g)
                    .map((o) => (
                      <Button
                        key={o.id}
                        size="sm"
                        variant={selected.includes(o.id) ? "primary" : "outline"}
                        onClick={() => toggleOption(o.id, g)}
                      >
                        {o.nameEn}
                        {o.priceDeltaSantim
                          ? ` +${formatETB(o.priceDeltaSantim)}`
                          : ""}
                      </Button>
                    ))}
                </div>
              </div>
            ))}
            <div className="mt-5 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setPicker(null)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={confirmPicker}>
                Add to cart
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}