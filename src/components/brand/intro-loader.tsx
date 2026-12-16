"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const SESSION_KEY = "barachiel-intro-played";
const SAFETY_MS = 4500;
const LOGO_SRC = "/brand/barachiel-logo-loader.webp";

type IntroLoaderProps = {
  brandName: string;
  tagline: string;
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readShouldShowIntro(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return !sessionStorage.getItem(SESSION_KEY);
  } catch {
    return false;
  }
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

export function IntroLoader({ brandName, tagline }: IntroLoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const steamRefs = useRef<(SVGPathElement | null)[]>([]);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const coffeeRef = useRef<HTMLParagraphElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageReadyRef = useRef(false);
  const startedRef = useRef(false);

  const [visible, setVisible] = useState(readShouldShowIntro);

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

  const runIntro = useCallback(
    (reduced: boolean) => {
      if (startedRef.current) return;
      startedRef.current = true;

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const ring = ringRef.current;
      const logo = logoWrapRef.current;
      if (!overlay || !panel || !ring || !logo) {
        finish();
        return;
      }

      const steam = steamRefs.current.filter(Boolean) as SVGPathElement[];
      steam.forEach((el) => prepStroke(el));

      gsap.set(overlay, { opacity: 1 });
      gsap.set(panel, { y: 0, opacity: 1, scale: 1 });
      gsap.set(glowRef.current, { opacity: reduced ? 0.85 : 0.55, scale: 1 });
      gsap.set(logo, {
        opacity: reduced ? 1 : 0,
        scale: reduced ? 1 : 0.85,
        filter: reduced ? "blur(0px)" : "blur(10px)",
        transformOrigin: "50% 50%",
      });
      gsap.set(ring, { opacity: reduced ? 0.6 : 1 });
      if (!reduced) {
        prepStroke(ring);
      }
      gsap.set(steam, { opacity: reduced ? 0 : 0 });
      gsap.set(wordmarkRef.current, { opacity: 0, y: reduced ? 0 : 14 });
      gsap.set([titleRef.current, coffeeRef.current, taglineRef.current], {
        opacity: 0,
        y: reduced ? 0 : 12,
      });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });
      timelineRef.current = tl;

      if (reduced) {
        tl.to(wordmarkRef.current, { opacity: 1, duration: 0.2 }, 0);
        tl.to([titleRef.current, coffeeRef.current], { opacity: 1, duration: 0.2 }, 0);
        tl.to(taglineRef.current, { opacity: 1, duration: 0.2 }, 0.05);
        tl.to({}, { duration: 0.35 });
        tl.to(panel, { opacity: 0, duration: 0.25, ease: "power2.in" }, ">");
        tl.to(overlay, { opacity: 0, duration: 0.25, ease: "power2.in" }, "<");
        return;
      }

      tl.to(ring, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut" }, 0);
      tl.to(
        glowRef.current,
        { opacity: 0.9, scale: 1.08, duration: 1.1, ease: "sine.out" },
        0.15,
      );
      tl.to(
        logo,
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.95,
          ease: "power3.out",
        },
        0.55,
      );

      const animateSteam = (el: SVGPathElement, start: number) => {
        tl.set(el, { strokeDashoffset: el.getTotalLength(), opacity: 0.9 }, start);
        tl.to(el, { strokeDashoffset: 0, duration: 0.55, ease: "sine.out" }, start);
        tl.to(
          el,
          { y: -14, opacity: 0, duration: 1.35, ease: "sine.inOut" },
          start + 0.35,
        );
      };
      if (steam[0]) animateSteam(steam[0], 1.15);
      if (steam[1]) animateSteam(steam[1], 1.45);
      if (steam[2]) animateSteam(steam[2], 1.75);

      tl.to(titleRef.current, { opacity: 1, y: 0, duration: 0.55 }, 2.05);
      tl.to(coffeeRef.current, { opacity: 1, y: 0, duration: 0.5 }, 2.28);
      tl.to(taglineRef.current, { opacity: 1, y: 0, duration: 0.5 }, 2.55);

      tl.to({}, { duration: 0.7 }, 3);

      tl.to(
        logo,
        { scale: 1.04, duration: 0.45, ease: "power2.inOut" },
        3.7,
      );
      tl.to(
        panel,
        { y: -24, opacity: 0, duration: 0.45, ease: "power2.inOut" },
        3.7,
      );
      tl.to(overlay, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 3.7);
    },
    [finish],
  );

  const tryStart = useCallback(() => {
    if (!visible || startedRef.current) return;
    runIntro(false);
  }, [visible, runIntro]);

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
      if (prefersReducedMotion()) {
        runIntro(true);
        return;
      }
      if (imageReadyRef.current) tryStart();
    },
    { dependencies: [visible, tryStart, runIntro], scope: overlayRef },
  );

  useEffect(() => {
    if (!visible || prefersReducedMotion()) return;
    const fallback = window.setTimeout(() => {
      imageReadyRef.current = true;
      tryStart();
    }, 600);
    return () => clearTimeout(fallback);
  }, [visible, tryStart]);

  const onLogoReady = () => {
    imageReadyRef.current = true;
    if (visible && !prefersReducedMotion()) tryStart();
  };

  const onLogoError = () => {
    imageReadyRef.current = true;
    if (visible && !prefersReducedMotion()) tryStart();
  };

  if (!visible) return null;

  const displayName = brandName.toUpperCase();

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-bg"
      aria-hidden
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute h-[min(70vw,320px)] w-[min(70vw,320px)] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.28)_0%,rgba(245,158,11,0.08)_42%,transparent_72%)] blur-2xl"
        aria-hidden
      />
      <div
        ref={panelRef}
        className="relative flex max-w-[min(92vw,360px)] flex-col items-center px-6 text-center"
      >
        <div className="relative aspect-square w-[min(58vw,220px)] max-w-[220px]">
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden
          >
            <circle
              ref={ringRef}
              cx="100"
              cy="100"
              r="92"
              stroke="var(--accent)"
              strokeWidth="2.25"
              opacity={0.95}
            />
            <path
              ref={(el) => {
                steamRefs.current[0] = el;
              }}
              d="M 88 42 C 84 30 90 18 86 6"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              ref={(el) => {
                steamRefs.current[1] = el;
              }}
              d="M 100 40 C 104 28 98 16 102 4"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              ref={(el) => {
                steamRefs.current[2] = el;
              }}
              d="M 112 44 C 116 32 110 20 114 8"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <div
            ref={logoWrapRef}
            className="relative z-[1] h-full w-full will-change-[transform,filter,opacity]"
          >
            <Image
              src={LOGO_SRC}
              alt=""
              width={320}
              height={299}
              priority
              sizes="220px"
              className="h-full w-full object-contain"
              onLoad={onLogoReady}
              onError={onLogoError}
            />
          </div>
        </div>

        <div ref={wordmarkRef} className="mt-5 flex flex-col items-center gap-1">
          <p
            ref={titleRef}
            className="font-[family-name:var(--font-heading)] text-[1.35rem] font-extrabold tracking-[0.28em] text-text sm:text-2xl"
          >
            {displayName}
          </p>
          <p
            ref={coffeeRef}
            className="text-[0.7rem] font-semibold uppercase tracking-[0.55em] text-accent sm:text-xs"
          >
            Coffee
          </p>
        </div>
        <p ref={taglineRef} className="mt-3 max-w-[280px] text-sm leading-relaxed text-text-muted">
          {tagline}
        </p>
      </div>
    </div>
  );
}