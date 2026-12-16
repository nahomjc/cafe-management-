import type { Metadata } from "next";
import Link from "next/link";
import { Coffee } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6 py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(245,158,11,0.12),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />

      <div className="relative w-full max-w-md text-center">
        <BrandLockup
          className="mx-auto justify-center"
          wordmarkVisibility="always"
        />

        <div className="mt-12 border-y border-border/80 py-10">
          <p
            className="font-[family-name:var(--font-heading)] text-[clamp(5rem,18vw,7.5rem)] font-extrabold leading-none tracking-tighter text-accent/20"
            aria-hidden
          >
            404
          </p>
          <div className="mx-auto mt-4 flex w-16 items-center justify-center gap-2">
            <span className="h-px flex-1 bg-border-strong" aria-hidden />
            <Coffee className="size-4 text-accent" strokeWidth={2} aria-hidden />
            <span className="h-px flex-1 bg-border-strong" aria-hidden />
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-text md:text-2xl">
            Page not found
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
            This page may have moved, or the link is out of date. Head back to
            the menu or home — your coffee is waiting.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="min-w-[160px]">
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-w-[160px]">
            <Link href="/menu">Browse menu</Link>
          </Button>
        </div>

        <p className="mt-10 text-xs text-text-subtle">
          Staff?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in to admin
          </Link>
        </p>
      </div>
    </div>
  );
}