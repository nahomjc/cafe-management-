import { notFound } from "next/navigation";
import { MenuItemDetail } from "@/components/customer/menu-item-detail";
import { getCachedPublicMenu } from "@/server/services/menu-cache";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
};

export default async function MenuItemPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const from = sp.from;

  let menu;
  try {
    menu = await getCachedPublicMenu();
  } catch {
    notFound();
  }

  const item = menu.items.find((i) => i.id === id);
  if (!item) notFound();

  const category = menu.categories.find((c) => c.id === item.categoryId);
  const backHref =
    from === "portal"
      ? category
        ? `/m?category=${encodeURIComponent(category.slug)}`
        : "/m"
      : from === "home"
        ? "/"
        : category
          ? `/menu?category=${encodeURIComponent(category.slug)}`
          : "/menu";

  return (
    <MenuItemDetail
      backHref={backHref}
      categoryName={category?.nameEn ?? null}
      item={{
        id: item.id,
        nameEn: item.nameEn,
        descriptionEn: item.descriptionEn,
        priceSantim: item.priceSantim,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl ?? null,
        options: item.options.map((o) => ({
          id: o.id,
          groupNameEn: o.groupNameEn,
          nameEn: o.nameEn,
          priceDeltaSantim: o.priceDeltaSantim,
          isRequired: o.isRequired,
        })),
      }}
    />
  );
}