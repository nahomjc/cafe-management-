"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MenuSearchToolbar } from "@/components/customer/menu-search-toolbar";
import { MenuEmptySearch } from "@/components/customer/menu-empty-search";
import { useMenuFilterUrl } from "@/components/customer/use-menu-filter-url";
import {
  filterMenuItems,
  type MenuCategoryRef,
} from "@/lib/menu/search-filter";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/store";
import { toast } from "sonner";
import { CustomerHeader } from "@/components/customer/customer-header";
import { CategoryChips } from "@/components/customer/category-chips";
import { MenuItemThumb } from "@/components/customer/menu-item-thumb";
import {
  CategoryChipsSkeleton,
  MenuListSkeleton,
} from "@/components/ui/loading-skeletons";

type MenuOption = {
  id: string;
  groupNameEn: string;
  nameEn: string;
  priceDeltaSantim: number;
};

type MenuItem = {
  id: string;
  categoryId: string;
  nameEn: string;
  descriptionEn: string | null;
  priceSantim: number;
  isAvailable: boolean;
  imageUrl?: string | null;
  options: MenuOption[];
};

export default function MenuPage() {
  const {
    categorySlug,
    query,
    sort,
    availableOnly,
    linkSearch,
    setQuery,
    setSort,
    setAvailableOnly,
    clearFilters,
  } = useMenuFilterUrl();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategoryRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<MenuItem | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const addLine = useCartStore((s) => s.addLine);
  const cartCount = useCartStore((s) => s.count());

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((j) => {
        setItems(j.data?.items ?? []);
        setCategories(
          (j.data?.categories ?? []).map((c: MenuCategoryRef) => ({
            id: c.id,
            nameEn: c.nameEn,
            slug: c.slug,
          })),
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const visibleItems = useMemo(
    () =>
      filterMenuItems(items, categories, {
        query,
        categorySlug,
        availableOnly,
        sort,
      }),
    [items, categories, categorySlug, query, availableOnly, sort],
  );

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
      const inGroup = picker?.options.filter((o) => o.groupNameEn === group) ?? [];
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

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col bg-bg lg:min-h-0">
      <CustomerHeader
        title="Menu"
        backHref="/"
        right={
          cartCount > 0 ? (
            <span className="text-xs font-medium text-accent">{cartCount} in cart</span>
          ) : null
        }
      />
      <div className="px-4 pt-3">
        {!loading ? (
          <MenuSearchToolbar
            query={query}
            onQueryChange={setQuery}
            sort={sort}
            onSortChange={setSort}
            availableOnly={availableOnly}
            onAvailableOnlyChange={setAvailableOnly}
            resultCount={visibleItems.length}
            totalCount={items.length}
          />
        ) : null}
      </div>
      <div className="px-4 pt-3 lg:hidden">
        {loading ? (
          <CategoryChipsSkeleton variant="strip" />
        ) : (
          <CategoryChips
            categories={categories}
            activeSlug={categorySlug}
            linkSearch={linkSearch}
            desktopLayout="sidebar"
          />
        )}
      </div>

      <div className="flex-1 lg:grid lg:grid-cols-[minmax(200px,240px)_1fr] lg:gap-8 lg:px-0 lg:py-6">
        <aside className="hidden border-r border-border/50 pr-6 lg:block">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-subtle">
            Categories
          </p>
          {loading ? (
            <CategoryChipsSkeleton variant="sidebar" />
          ) : (
            <CategoryChips
              categories={categories}
              activeSlug={categorySlug}
              linkSearch={linkSearch}
              desktopLayout="sidebar"
            />
          )}
        </aside>

        <div className="px-4 py-4 lg:px-0 lg:py-0">
        {loading ? (
          <MenuListSkeleton />
        ) : visibleItems.length === 0 ? (
          <MenuEmptySearch onClear={clearFilters} />
        ) : (
          <ul className="flex flex-col gap-1 lg:grid lg:grid-cols-2 lg:gap-3 xl:grid-cols-2">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-[1.25rem] border border-transparent bg-surface/80 px-2 py-2.5 shadow-[0_6px_18px_rgba(74,54,38,0.05)] lg:rounded-[1.5rem] lg:border-border/70 lg:px-3 lg:py-3"
              >
                <Link
                  href={`/menu/${item.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <MenuItemThumb name={item.nameEn} imageUrl={item.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">
                      {item.nameEn}
                      {!item.isAvailable ? (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-text-subtle">
                          Sold out
                        </span>
                      ) : null}
                    </p>
                    <p className="line-clamp-2 text-xs leading-relaxed text-text-muted">
                      {item.descriptionEn ?? "House favorite"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-accent">
                      {formatETB(item.priceSantim)}
                    </p>
                  </div>
                </Link>
                <Button
                  size="icon"
                  className="h-10 w-10 shrink-0 rounded-full bg-[#1c1612] text-white shadow-[0_4px_14px_rgba(28,22,18,0.2)] hover:bg-[#2a2420]"
                  disabled={!item.isAvailable}
                  onClick={() => openPicker(item)}
                  aria-label={`Add ${item.nameEn}`}
                >
                  +
                </Button>
              </li>
            ))}
          </ul>
        )}
        </div>
      </div>

      {picker ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 pb-24">
          <div className="max-h-[70vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-border bg-surface p-5 shadow-[0_20px_48px_rgba(74,54,38,0.18)]">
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