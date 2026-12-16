"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BarachielIntroLogo } from "@/components/brand/barachiel-intro-logo";

const SESSION_KEY = "barachiel-intro-played";
const SAFETY_MS = 4500;

type IntroLoaderProps = {
  brandName: string;
  tagline: string;
  scriptLine?: string;
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function prepStroke(el: SVGGeometryElement) {
  const length = el.getTotalLength();
  gsap.set(el, {
    strokeDasharray: length,
    strokeDashoffset: length,
    opacity: 1,
  });
  return length;
}

export function IntroLoader({ brandName, tagline, scriptLine = "ባራክኤል" }: IntroLoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const scriptRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [visible, setVisible] = useState(false);

  const finish = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* private mode */
      }
    }
    timelineRef.current?.kill();
    timelineRef.current = null;
    if (safetyRef.current) {
      clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      return;
    }
    if (prefersReducedMotion()) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      return;
    }
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    safetyRef.current = setTimeout(finish, SAFETY_MS);
    return () => {
      if (safetyRef.current) clearTimeout(safetyRef.current);
    };
  }, [visible, finish]);

  useGSAP(
    () => {
      if (!visible) return;

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const svg = logoRef.current;
      if (!overlay || !panel || !svg) return;

      const draws = gsap.utils.toArray<SVGGeometryElement>("[data-intro-part].intro-draw", svg);
      const fills = gsap.utils.toArray<SVGElement>("[data-intro-part].intro-fill", svg);

      draws.forEach((el) => prepStroke(el));
      gsap.set(fills, { scale: 0.6, transformOrigin: "50% 50%", opacity: 0 });
      gsap.set([titleRef.current, taglineRef.current, scriptRef.current], {
        opacity: 0,
        y: 18,
      });
      gsap.set(overlay, { opacity: 1 });
      gsap.set(panel, { y: 0, opacity: 1 });

      const part = (name: string) =>
        svg.querySelector<SVGElement>(`[data-intro-part="${name}"]`);

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });
      timelineRef.current = tl;

      const drawPart = (name: string, duration: number, position?: string | number) => {
        const el = part(name);
        if (!el || !el.classList.contains("intro-draw")) return;
        tl.to(el, { strokeDashoffset: 0, duration }, position ?? ">-0.15");
      };

      const revealFill = (name: string, duration: number, position?: string | number) => {
        const el = part(name);
        if (!el) return;
        tl.to(el, { scale: 1, opacity: 1, duration, ease: "back.out(1.4)" }, position ?? ">-0.12");
      };

      drawPart("ring", 0.65, 0);
      drawPart("saucer", 0.45);
      drawPart("saucer-line", 0.35);
      revealFill("cup", 0.55);
      drawPart("steam-light", 0.4);
      drawPart("steam-accent", 0.35);
      revealFill("bean-ring", 0.35);
      revealFill("bean", 0.25);

      tl.to(
        titleRef.current,
        { opacity: 1, y: 0, duration: 0.55 },
        2.05,
      );
      tl.to(
        scriptRef.current,
        { opacity: 1, y: 0, duration: 0.45 },
        2.35,
      );
      tl.to(
        taglineRef.current,
        { opacity: 1, y: 0, duration: 0.5 },
        2.55,
      );

      tl.to({}, { duration: 0.7 }, 3);

      tl.to(
        panel,
        { y: -28, opacity: 0, duration: 0.45, ease: "power2.inOut" },
        3.7,
      );
      tl.to(overlay, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 3.7);
    },
    { dependencies: [visible, finish], scope: overlayRef },
  );

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-bg"
      aria-hidden
    >
      <div
        ref={panelRef}
        className="flex max-w-[min(92vw,340px)] flex-col items-center px-6 text-center"
      >
        <BarachielIntroLogo
          ref={logoRef}
          className="h-auto w-[min(52vw,200px)] max-w-[200px]"
        />
        <p
          ref={titleRef}
          className="mt-6 font-[family-name:var(--font-heading)] text-xl font-extrabold tracking-[0.12em] text-text sm:text-2xl"
        >
          {brandName.toUpperCase()}
        </p>
        <p
          ref={scriptRef}
          className="mt-2 text-lg text-text/90"
          lang="am"
        >
          {scriptLine}
        </p>
        <p ref={taglineRef} className="mt-3 text-sm text-text-muted">
          {tagline}
        </p>
      </div>
    </div>
  );
}