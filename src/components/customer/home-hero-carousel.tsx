"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOME_HERO_SLIDES } from "@/lib/hero/slides";
import { formatETB } from "@/lib/money";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 5500;

export function HomeHeroCarousel({
  brandName,
  tagline,
  featured,
}: {
  brandName: string;
  tagline: string;
  featured?: {
    id: string;
    nameEn: string;
    priceSantim: number;
  } | null;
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
      className="relative mx-4 mt-3 overflow-hidden rounded-[2rem] shadow-[0_24px_48px_rgba(74,54,38,0.16)] lg:mx-0 lg:mt-6 lg:rounded-[2.25rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      aria-roledescription="carousel"
      aria-label="Barachiel Coffee highlights"
    >
      <div className="relative aspect-[3/4] w-full sm:aspect-[4/5] md:aspect-[5/4] lg:aspect-[16/9] lg:max-h-[min(560px,58vh)]">
        {HOME_HERO_SLIDES.map((slide, i) => (
          <div
            key={slide.src}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
              i === index ? "z-[1] opacity-100" : "z-0 opacity-0",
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
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/70 via-black/15 to-black/20"
          aria-hidden
        />

        <p className="absolute left-4 top-4 z-[3] inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md sm:left-5 sm:top-5">
          <span className="size-1.5 rounded-full bg-white" aria-hidden />
          Your daily pour
        </p>

        <div className="absolute inset-x-0 bottom-0 z-[3] flex flex-col gap-4 p-4 pb-5 sm:p-6 lg:p-8">
          {featured ? (
            <Link
              href={`/menu/${featured.id}?from=home`}
              className="flex w-full items-center gap-3 rounded-full bg-white/92 px-4 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.22)] backdrop-blur-md lg:max-w-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1c1612]">
                  {featured.nameEn}
                </p>
                <p className="text-xs font-medium tabular-nums text-[#c45c26]">
                  {formatETB(featured.priceSantim)}
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1c1612] text-white">
                <Plus className="size-4" strokeWidth={2.5} />
              </span>
            </Link>
          ) : (
            <p className="sr-only">{brandName}</p>
          )}

          <h1 className="font-display max-w-[12ch] text-[2.45rem] font-medium leading-[1.05] tracking-tight text-white sm:text-5xl lg:max-w-none lg:text-[3.4rem]">
            Your coffee,{" "}
            <em className="italic font-normal text-white/95">your way</em>
          </h1>
          <p className="hidden max-w-md text-sm text-white/80 lg:block">{tagline}</p>

          {count > 1 ? (
            <div className="flex gap-1.5">
              {HOME_HERO_SLIDES.map((slide, i) => (
                <button
                  key={slide.src}
                  type="button"
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-7 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75",
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          ) : null}

          <Button
            asChild
            size="lg"
            className="h-14 w-full rounded-full bg-[#1c1612] text-base font-semibold text-white shadow-[0_12px_28px_rgba(0,0,0,0.28)] hover:bg-[#2a2420] lg:max-w-sm"
          >
            <Link href="/menu" className="flex items-center justify-between gap-3">
              <span className="flex-1 text-center">Get started</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-white/10">
                <ArrowRight className="size-5" />
              </span>
            </Link>
          </Button>
          <p className="text-center text-sm text-white/80 lg:text-left">
            Have an account?{" "}
            <Link href="/orders" className="font-semibold text-white underline-offset-2 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              className="absolute left-3 top-1/2 z-[4] hidden -translate-y-1/2 items-center justify-center rounded-full bg-white/20 p-2 text-white backdrop-blur-md transition hover:bg-white/35 md:flex"
              aria-label="Previous slide"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 z-[4] hidden -translate-y-1/2 items-center justify-center rounded-full bg-white/20 p-2 text-white backdrop-blur-md transition hover:bg-white/35 md:flex"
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