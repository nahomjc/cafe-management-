import {
  buildHomeSpotlightItems,
  spotlightBadgeForItem,
  type SpotlightMenuItem,
} from "@/lib/menu/home-spotlight";

export type MenuSort = "relevance" | "price_asc" | "price_desc" | "name_asc";

export type MenuSearchableItem = {
  id: string;
  categoryId: string;
  nameEn: string;
  descriptionEn?: string | null;
  priceSantim: number;
  isAvailable: boolean;
  imageUrl?: string | null;
};

export type MenuCategoryRef = { id: string; nameEn: string; slug: string };

const DRINK_SLUGS = new Set(["coffee", "drinks"]);
const FOOD_SLUGS = new Set(["breakfast", "lunch", "desserts"]);

function normalizeQuery(q: string) {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

function sortItems<T extends MenuSearchableItem>(
  items: T[],
  sort: MenuSort,
  query: string,
): T[] {
  const copy = [...items];
  if (sort === "price_asc") {
    return copy.sort((a, b) => a.priceSantim - b.priceSantim);
  }
  if (sort === "price_desc") {
    return copy.sort((a, b) => b.priceSantim - a.priceSantim);
  }
  if (sort === "name_asc") {
    return copy.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
  }
  const nq = normalizeQuery(query);
  if (!nq) return copy;
  return copy.sort((a, b) => {
    const score = (item: T) => {
      const name = item.nameEn.toLowerCase();
      if (name.startsWith(nq)) return 0;
      if (name.includes(nq)) return 1;
      return 2;
    };
    return score(a) - score(b);
  });
}

export function filterMenuItems<T extends MenuSearchableItem>(
  items: T[],
  categories: MenuCategoryRef[],
  opts: {
    query?: string | null;
    categorySlug?: string | null;
    availableOnly?: boolean;
    sort?: MenuSort;
  },
): T[] {
  const slugByCat = new Map(categories.map((c) => [c.id, c.slug]));
  const nameByCat = new Map(categories.map((c) => [c.id, c.nameEn.toLowerCase()]));

  let list = items;
  if (opts.categorySlug) {
    const cat = categories.find((c) => c.slug === opts.categorySlug);
    if (cat) list = list.filter((i) => i.categoryId === cat.id);
  }
  if (opts.availableOnly) {
    list = list.filter((i) => i.isAvailable);
  }

  const nq = normalizeQuery(opts.query ?? "");
  if (nq) {
    list = list.filter((i) => {
      const hay = [
        i.nameEn,
        i.descriptionEn ?? "",
        nameByCat.get(i.categoryId) ?? "",
        slugByCat.get(i.categoryId) ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(nq);
    });
  }

  return sortItems(list, opts.sort ?? "relevance", opts.query ?? "");
}

export function menuHasActiveFilters(opts: {
  query?: string | null;
  categorySlug?: string | null;
  availableOnly?: boolean;
}) {
  return Boolean(
    opts.query?.trim() ||
      opts.categorySlug ||
      opts.availableOnly,
  );
}

export function mapItemsToSpotlight(
  items: MenuSearchableItem[],
  categories: { id: string; slug: string }[],
): SpotlightMenuItem[] {
  const slugByCat = new Map(categories.map((c) => [c.id, c.slug]));
  return items.map((picked) => {
    const slug = slugByCat.get(picked.categoryId) ?? "menu";
    const { label, tone } = spotlightBadgeForItem(picked.id);
    const kind = DRINK_SLUGS.has(slug)
      ? "drink"
      : FOOD_SLUGS.has(slug)
        ? "food"
        : "drink";
    return {
      id: picked.id,
      nameEn: picked.nameEn,
      priceSantim: picked.priceSantim,
      imageUrl: picked.imageUrl ?? null,
      categorySlug: slug,
      kind,
      badgeLabel: label,
      badgeTone: tone,
    };
  });
}

export function homeDisplaySpotlightItems(
  allItems: MenuSearchableItem[],
  categories: MenuCategoryRef[],
  filtered: MenuSearchableItem[],
  filtersActive: boolean,
): SpotlightMenuItem[] {
  if (filtersActive) {
    return mapItemsToSpotlight(filtered, categories);
  }
  return buildHomeSpotlightItems(
    allItems.map((i) => ({
      ...i,
      imageUrl: i.imageUrl ?? null,
    })),
    categories.map((c) => ({ id: c.id, slug: c.slug })),
  );
}

export function menuSearchParamsFromUrl(
  search: Pick<URLSearchParams, "get">,
): {
  categorySlug: string | null;
  query: string;
  sort: MenuSort;
  availableOnly: boolean;
} {
  const sortRaw = search.get("sort");
  const sort: MenuSort =
    sortRaw === "price_asc" ||
    sortRaw === "price_desc" ||
    sortRaw === "name_asc"
      ? sortRaw
      : "relevance";
  return {
    categorySlug: search.get("category"),
    query: search.get("q") ?? "",
    sort,
    availableOnly: search.get("stock") === "1",
  };
}

export function buildMenuFilterSearchParams(
  current: URLSearchParams,
  patch: Partial<{
    category: string | null;
    q: string | null;
    sort: MenuSort | null;
    stock: "1" | null;
  }>,
): string {
  const next = new URLSearchParams(current.toString());
  if (patch.category !== undefined) {
    if (patch.category) next.set("category", patch.category);
    else next.delete("category");
  }
  if (patch.q !== undefined) {
    const v = patch.q?.trim();
    if (v) next.set("q", v);
    else next.delete("q");
  }
  if (patch.sort !== undefined) {
    if (patch.sort && patch.sort !== "relevance") next.set("sort", patch.sort);
    else next.delete("sort");
  }
  if (patch.stock !== undefined) {
    if (patch.stock === "1") next.set("stock", "1");
    else next.delete("stock");
  }
  const s = next.toString();
  return s ? `?${s}` : "";
}