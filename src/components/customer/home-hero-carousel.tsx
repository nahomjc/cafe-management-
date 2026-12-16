"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOME_HERO_SLIDES } from "@/lib/hero/slides";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 5500;

export function HomeHeroCarousel({
  brandName,
  tagline,
}: {
  brandName: string;
  tagline: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = HOME_HERO_SLIDES.length;

  const go = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, count]);

  return (
    <section
      className="relative mx-4 mt-4 overflow-hidden rounded-[var(--radius-xl)] border border-border/50 shadow-[0_24px_64px_rgba(0,0,0,0.45)] lg:mx-0 lg:mt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      aria-roledescription="carousel"
      aria-label="Barachiel Coffee highlights"
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[5/6] md:aspect-[3/2] lg:aspect-[2/1] lg:max-h-[min(520px,52vh)]">
        {HOME_HERO_SLIDES.map((slide, i) => (
          <div
            key={slide.src}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
              i === index ? "opacity-100 z-[1]" : "opacity-0 z-0",
            )}
            aria-hidden={i !== index}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt={i === index ? slide.alt : ""}
              className={cn(
                "media-cover hero-slide-img absolute inset-0",
                i === index &&
                  "motion-safe:animate-[hero-kenburns_18s_ease-out_forwards]",
              )}
              style={
                {
                  "--hero-focal": slide.focal,
                  "--hero-focal-lg": slide.focalLg,
                  objectPosition: "var(--hero-focal)",
                  transformOrigin: "var(--hero-focal)",
                } as CSSProperties
              }
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        ))}

        <div
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-bg via-bg/50 to-transparent md:via-bg/35"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-[min(100%,680px)] bg-gradient-to-r from-bg/88 via-bg/45 to-transparent lg:w-[min(58%,760px)] lg:from-bg/82 lg:via-bg/35"
          aria-hidden
        />

        <div className="absolute inset-0 z-[3] grid content-end gap-5 p-5 pb-14 sm:p-6 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10 lg:p-10 lg:pb-10">
          <div className="max-w-xl">
            <span className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-1 text-xs text-accent backdrop-blur-md">
              <Coffee className="h-3.5 w-3.5" aria-hidden />
              Fresh daily
            </span>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl">
              {brandName}
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
              {tagline}
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 lg:w-auto lg:max-w-sm lg:items-end lg:text-right">
            <p className="hidden text-sm leading-relaxed text-white/70 lg:block">
              Order for dine-in, takeaway, or bicycle delivery same menu on
              every device.
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row lg:justify-end">
              <Button
                asChild
                className="w-full shadow-[0_8px_28px_rgba(245,158,11,0.4)] lg:min-w-[200px]"
                size="lg"
              >
                <Link href="/menu">Start ordering →</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-black/35 text-white backdrop-blur-sm hover:border-white/40 hover:bg-black/55 lg:min-w-[160px]"
                size="lg"
              >
                <Link href="/orders">Your orders</Link>
              </Button>
            </div>
          </div>
        </div>

        {count > 1 ? (
          <>
            <div className="absolute bottom-4 left-1/2 z-[4] flex -translate-x-1/2 gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-2 backdrop-blur-md">
              {HOME_HERO_SLIDES.map((slide, i) => (
                <button
                  key={slide.src}
                  type="button"
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index
                      ? "w-6 bg-accent"
                      : "w-1.5 bg-white/40 hover:bg-white/70",
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>

            <button
              type="button"
              className="absolute left-3 top-1/2 z-[4] hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 p-2 text-white backdrop-blur-md transition hover:bg-black/65 md:flex lg:left-4"
              aria-label="Previous slide"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 z-[4] hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 p-2 text-white backdrop-blur-md transition hover:bg-black/65 md:flex lg:right-4"
              aria-label="Next slide"
              onClick={() => go(index + 1)}
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>
    </section>
  );
}
