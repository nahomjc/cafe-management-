import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { getCachedPublicMenu } from "@/server/services/menu-cache";
import { HomeMenuBrowse } from "@/components/customer/home-menu-browse";
import { HomeHeroCarousel } from "@/components/customer/home-hero-carousel";
import { IntroLoaderLazy } from "@/components/brand/intro-loader-lazy";

export default async function HomePage() {
  const t = await getTranslations("brand");
  let categories: { id: string; nameEn: string; slug: string }[] = [];
  let menuItems: {
    id: string;
    categoryId: string;
    nameEn: string;
    descriptionEn: string | null;
    priceSantim: number;
    isAvailable: boolean;
    imageUrl: string | null;
  }[] = [];
  try {
    const menu = await getCachedPublicMenu();
    categories = menu.categories.map((c) => ({
      id: c.id,
      nameEn: c.nameEn,
      slug: c.slug,
    }));
    menuItems = menu.items.map((i) => ({
      id: i.id,
      categoryId: i.categoryId,
      nameEn: i.nameEn,
      descriptionEn: i.descriptionEn ?? null,
      priceSantim: i.priceSantim,
      isAvailable: i.isAvailable,
      imageUrl: i.imageUrl ?? null,
    }));
  } catch {
    /* DB optional at build */
  }

  return (
    <>
      <IntroLoaderLazy brandName={t("name")} tagline={t("tagline")} />
      <div className="flex min-w-0 flex-col pb-6 lg:pb-10">
        <HomeHeroCarousel brandName={t("name")} tagline={t("tagline")} />

        <p className="mt-6 px-4 text-center text-sm text-text-muted lg:hidden">
          Order for dine-in, takeaway, or bicycle delivery.
        </p>
        <Button asChild variant="outline" className="mx-4 mt-4 w-[calc(100%-2rem)] lg:hidden">
          <Link href="/orders">Track your orders</Link>
        </Button>

        {menuItems.length > 0 ? (
          <Suspense fallback={null}>
            <HomeMenuBrowse categories={categories} items={menuItems} />
          </Suspense>
        ) : null}
      </div>
  </>
  );
}