import Link from "next/link";
import { Coffee } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { getCachedPublicMenu } from "@/server/services/menu-cache";
import { CategoryChips } from "@/components/customer/category-chips";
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
        <section className="relative mx-4 mt-4 overflow-hidden rounded-[var(--radius-xl)] lg:mx-0 lg:mt-6">
          <div className="aspect-[4/3] w-full bg-gradient-to-br from-amber-800/40 via-[#1a1410] to-bg lg:aspect-[21/9] lg:max-h-[min(420px,42vh)]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(245,158,11,0.25),transparent_55%)]" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 lg:flex-row lg:items-end lg:justify-between lg:p-10">
              <div className="max-w-xl">
                <span className="mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs text-accent backdrop-blur">
                  <Coffee className="h-3.5 w-3.5" />
                  Fresh daily
                </span>
                <h1 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold leading-tight text-white lg:text-4xl xl:text-5xl">
                  {t("name")}
                </h1>
                <p className="mt-2 max-w-[260px] text-sm text-white/75 lg:max-w-md lg:text-base">
                  {t("tagline")}
                </p>
              </div>
              <p className="mt-4 hidden max-w-xs text-sm text-white/60 lg:block">
                Order for dine-in, takeaway, or bicycle delivery — same menu on
                every device.
              </p>
              <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row lg:mt-0 lg:w-auto lg:shrink-0">
                <Button
                  asChild
                  className="w-full shadow-[0_8px_28px_rgba(245,158,11,0.35)] lg:min-w-[200px]"
                  size="lg"
                >
                  <Link href="/menu">Start ordering →</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-white/20 bg-black/30 text-white hover:bg-black/50 lg:min-w-[160px]"
                  size="lg"
                >
                  <Link href="/orders">Your orders</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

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