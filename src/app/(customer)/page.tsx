import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { getCachedPublicMenu } from "@/server/services/menu-cache";
import { CategoryChips } from "@/components/customer/category-chips";
import { HomeHeroCarousel } from "@/components/customer/home-hero-carousel";
import { HomeSpotlightList } from "@/components/customer/home-spotlight-list";
import { buildHomeSpotlightItems } from "@/lib/menu/home-spotlight";
import { IntroLoaderLazy } from "@/components/brand/intro-loader-lazy";

export default async function HomePage() {
  const t = await getTranslations("brand");
  let categories: { id: string; nameEn: string; slug: string }[] = [];
  let spotlight: ReturnType<typeof buildHomeSpotlightItems> = [];
  try {
    const menu = await getCachedPublicMenu();
    categories = menu.categories.map((c) => ({
      id: c.id,
      nameEn: c.nameEn,
      slug: c.slug,
    }));
    spotlight = buildHomeSpotlightItems(
      menu.items.map((i) => ({
        id: i.id,
        categoryId: i.categoryId,
        nameEn: i.nameEn,
        priceSantim: i.priceSantim,
        isAvailable: i.isAvailable,
        imageUrl: i.imageUrl ?? null,
      })),
      categories,
    );
  } catch {
    /* DB optional at build */
  }

  return (
    <>
      <IntroLoaderLazy brandName={t("name")} tagline={t("tagline")} />
      <div className="flex min-w-0 flex-col pb-6 lg:pb-10">
        <HomeHeroCarousel brandName={t("name")} tagline={t("tagline")} />

        {categories.length > 0 ? (
          <section className="mt-6 px-4 lg:px-0">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-subtle">
              Categories
            </p>
            <CategoryChips categories={categories} desktopLayout="grid" />
          </section>
        ) : null}

        <section className="mt-8 px-4 lg:px-0">
          <p className="text-center text-sm text-text-muted lg:hidden">
            Order for dine-in, takeaway, or bicycle delivery.
          </p>
          <Button asChild variant="outline" className="mt-4 w-full lg:hidden">
            <Link href="/orders">Track your orders</Link>
          </Button>
          <HomeSpotlightList items={spotlight} />
        </section>
      </div>
  </>
  );
}