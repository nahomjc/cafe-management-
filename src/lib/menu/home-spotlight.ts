const DRINK_SLUGS = new Set(["coffee", "drinks"]);
const FOOD_SLUGS = new Set(["breakfast", "lunch", "desserts"]);

const BADGES = [
  { label: "High order", tone: "preparing" as const },
  { label: "Popular", tone: "new" as const },
  { label: "Best seller", tone: "success" as const },
  { label: "Trending", tone: "preparing" as const },
  { label: "Staff pick", tone: "muted" as const },
  { label: "Fan favorite", tone: "success" as const },
];

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function spotlightBadgeForItem(itemId: string) {
  const badge = BADGES[hashId(itemId) % BADGES.length]!;
  return badge;
}

export type SpotlightMenuItem = {
  id: string;
  nameEn: string;
  priceSantim: number;
  imageUrl: string | null;
  categorySlug: string;
  kind: "drink" | "food";
  badgeLabel: string;
  badgeTone: (typeof BADGES)[number]["tone"];
};

/** Interleaved drink/food feed for the home page. Omit `limit` to include every available item. */
export function buildHomeSpotlightItems(
  items: {
    id: string;
    categoryId: string;
    nameEn: string;
    priceSantim: number;
    isAvailable: boolean;
    imageUrl: string | null;
  }[],
  categories: { id: string; slug: string }[],
  limit?: number,
): SpotlightMenuItem[] {
  const slugByCat = new Map(categories.map((c) => [c.id, c.slug]));

  const drinks = items
    .filter(
      (i) =>
        i.isAvailable && DRINK_SLUGS.has(slugByCat.get(i.categoryId) ?? ""),
    )
    .sort((a, b) => hashId(a.id) - hashId(b.id));

  const foods = items
    .filter(
      (i) => i.isAvailable && FOOD_SLUGS.has(slugByCat.get(i.categoryId) ?? ""),
    )
    .sort((a, b) => hashId(a.id) - hashId(b.id));

  const mixed: SpotlightMenuItem[] = [];
  let di = 0;
  let fi = 0;

  while (di < drinks.length || fi < foods.length) {
    if (limit !== undefined && mixed.length >= limit) break;
    const preferDrink = mixed.length % 2 === 0;
    let picked: (typeof items)[number] | undefined;
    let kind: "drink" | "food" = "drink";

    if (preferDrink && di < drinks.length) {
      picked = drinks[di++];
      kind = "drink";
    } else if (fi < foods.length) {
      picked = foods[fi++];
      kind = "food";
    } else if (di < drinks.length) {
      picked = drinks[di++];
      kind = "drink";
    }

    if (!picked) break;
    const slug = slugByCat.get(picked.categoryId) ?? "menu";
    const { label, tone } = spotlightBadgeForItem(picked.id);
    mixed.push({
      id: picked.id,
      nameEn: picked.nameEn,
      priceSantim: picked.priceSantim,
      imageUrl: picked.imageUrl,
      categorySlug: slug,
      kind,
      badgeLabel: label,
      badgeTone: tone,
    });
  }

  return mixed;
}