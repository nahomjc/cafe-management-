"use client";

import Link from "next/link";
import { SearchX } from "lucide-react";
import { CategoryChips } from "@/components/customer/category-chips";
import { HomeSpotlightList } from "@/components/customer/home-spotlight-list";
import { MenuSearchToolbar } from "@/components/customer/menu-search-toolbar";
import { useMenuFilterUrl } from "@/components/customer/use-menu-filter-url";
import { Button } from "@/components/ui/button";
import {
  filterMenuItems,
  homeDisplaySpotlightItems,
  menuHasActiveFilters,
  type MenuCategoryRef,
  type MenuSearchableItem,
} from "@/lib/menu/search-filter";

export function HomeMenuBrowse({
  categories,
  items,
}: {
  categories: MenuCategoryRef[];
  items: MenuSearchableItem[];
}) {
  const {
    categorySlug,
    query,
    sort,
    availableOnly,
    setQuery,
    setSort,
    setAvailableOnly,
    clearFilters,
    linkSearch,
  } = useMenuFilterUrl();

  const filtersActive = menuHasActiveFilters({
    query,
    categorySlug,
    availableOnly,
  });

  const filtered = filterMenuItems(items, categories, {
    query,
    categorySlug,
    availableOnly,
    sort,
  });

  const spotlight = homeDisplaySpotlightItems(
    items,
    categories,
    filtered,
    filtersActive,
  );

  return (
    <>
      <section className="mt-6 px-4 lg:px-0">
        <MenuSearchToolbar
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          availableOnly={availableOnly}
          onAvailableOnlyChange={setAvailableOnly}
          resultCount={filtered.length}
          totalCount={items.length}
        />
      </section>

      {categories.length > 0 ? (
        <section className="mt-4 px-4 lg:px-0">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-subtle">
            Categories
          </p>
          <CategoryChips
            categories={categories}
            activeSlug={categorySlug}
            baseHref="/"
            linkSearch={linkSearch}
            desktopLayout="grid"
          />
        </section>
      ) : null}

      <section className="mt-6 px-4 lg:px-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-border/70 bg-surface/50 px-6 py-14 text-center">
            <SearchX className="h-10 w-10 text-text-subtle" strokeWidth={1.5} />
            <p className="mt-4 font-semibold">No items match your search</p>
            <p className="mt-2 max-w-sm text-sm text-text-muted">
              Try a different name, turn off &quot;In stock only&quot;, or browse
              all categories.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-6"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
            <Button asChild className="mt-2 w-full max-w-xs sm:w-auto">
              <Link href="/menu">Open full menu</Link>
            </Button>
          </div>
        ) : (
          <HomeSpotlightList
            items={spotlight}
            searchQuery={query}
            filtersActive={filtersActive}
          />
        )}
      </section>
    </>
  );
}