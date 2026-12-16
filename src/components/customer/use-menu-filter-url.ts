"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { MenuSort } from "@/lib/menu/search-filter";
import {
  buildMenuFilterSearchParams,
  menuSearchParamsFromUrl,
} from "@/lib/menu/search-filter";

export function useMenuFilterUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const { categorySlug, query, sort, availableOnly } = useMemo(
    () => menuSearchParamsFromUrl(search),
    [search],
  );

  const pushParams = useCallback(
    (
      patch: Partial<{
        category: string | null;
        q: string | null;
        sort: MenuSort | null;
        stock: "1" | null;
      }>,
    ) => {
      const qs = buildMenuFilterSearchParams(
        new URLSearchParams(search.toString()),
        patch,
      );
      router.replace(`${pathname}${qs}`, { scroll: false });
    },
    [pathname, router, search],
  );

  const linkSearch = useMemo(() => {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (sort !== "relevance") p.set("sort", sort);
    if (availableOnly) p.set("stock", "1");
    return p;
  }, [query, sort, availableOnly]);

  return {
    categorySlug,
    query,
    sort,
    availableOnly,
    linkSearch,
    setQuery: (q: string) => pushParams({ q }),
    setSort: (s: MenuSort) => pushParams({ sort: s }),
    setAvailableOnly: (v: boolean) => pushParams({ stock: v ? "1" : null }),
    clearFilters: () => router.replace(pathname, { scroll: false }),
  };
}