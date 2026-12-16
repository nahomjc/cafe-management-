"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "@/components/brand/intro-loader.module.css";

const SESSION_KEY = "barachiel-intro-played";
const SAFETY_MS = 4500;
const LOGO_1X = "/brand/barachiel-logo-loader.webp";
const LOGO_2X = "/brand/barachiel-logo-loader-2x.webp";

type IntroLoaderProps = {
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
  });
  return length;
}

function clearIntroPending() {
  document.documentElement.removeAttribute("data-intro-pending");
}

function pageContentEl(): HTMLElement | null {
  return document.querySelector("[data-intro-page-content]");
}

export function IntroLoader({ tagline }: IntroLoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLHRElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageReadyRef = useRef(false);
  const startedRef = useRef(false);

  const [visible, setVisible] = useState(readShouldShowIntro);

  const revealPage = useCallback(() => {
    const page = pageContentEl();
    const chrome = document.querySelectorAll("[data-customer-chrome]");
    const targets = [page, ...chrome].filter((n): n is Element => Boolean(n));
    if (!targets.length) {
      clearIntroPending();
      return;
    }
    gsap.to(targets, {
      opacity: 1,
      duration: 0.5,
      ease: "power2.out",
      onComplete: clearIntroPending,
    });
  }, []);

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
    revealPage();
    setVisible(false);
  }, [revealPage]);

  const runIntro = useCallback(
    (reduced: boolean) => {
      if (startedRef.current) return;
      startedRef.current = true;

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const ring = ringRef.current;
      const logo = logoWrapRef.current;
      const divider = dividerRef.current;
      const taglineEl = taglineRef.current;
      const page = pageContentEl();
      if (!overlay || !panel || !ring || !logo || !divider || !taglineEl) {
        finish();
        return;
      }

      if (page) gsap.set(page, { opacity: 0 });

      gsap.set(overlay, { opacity: 1 });
      gsap.set(panel, { opacity: 1, y: 0, scale: 1 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });
      timelineRef.current = tl;

      if (reduced) {
        gsap.set(glowRef.current, { opacity: 0.75, scale: 1 });
        gsap.set(ring, { opacity: 0.45, strokeDashoffset: 0, strokeWidth: 1.25 });
        gsap.set(logo, { opacity: 1, scale: 1, filter: "blur(0px)" });
        gsap.set(divider, { opacity: 1, y: 0 });
        gsap.set(taglineEl, { opacity: 1, y: 0 });

        tl.to({}, { duration: 0.45 });
        tl.to(logo, { scale: 1.04, opacity: 0, duration: 0.28, ease: "power2.in" }, ">");
        tl.to([divider, taglineEl], { opacity: 0, duration: 0.25, ease: "power2.in" }, "<");
        tl.to(overlay, { opacity: 0, duration: 0.3, ease: "power2.in" }, "<0.05");
        tl.add(revealPage, "<0.1");
        return;
      }

      prepStroke(ring);
      gsap.set(ring, { opacity: 1, strokeWidth: 2.75 });
      gsap.set(glowRef.current, { opacity: 0, scale: 0.92 });
      gsap.set(logo, { opacity: 0, scale: 0.88, filter: "blur(14px)", transformOrigin: "50% 50%" });
      gsap.set(divider, { opacity: 0, y: 10 });
      gsap.set(taglineEl, { opacity: 0, y: 10 });

      tl.to(ring, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0);
      tl.to(
        glowRef.current,
        { opacity: 0.88, scale: 1, duration: 1, ease: "sine.out" },
        0.2,
      );
      tl.to(
        logo,
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.9,
          ease: "power3.out",
        },
        0.45,
      );
      tl.to(
        ring,
        { strokeWidth: 1.15, opacity: 0.5, duration: 0.45, ease: "power1.out" },
        0.72,
      );

      tl.to(divider, { opacity: 1, y: 0, duration: 0.45 }, 1.85);
      tl.to(taglineEl, { opacity: 1, y: 0, duration: 0.5 }, 2.05);

      tl.to(logo, { scale: 1.03, duration: 0.65, ease: "sine.inOut" }, 2.55);

      tl.to({}, { duration: 0.35 }, 3.2);

      tl.to(
        logo,
        { scale: 1.07, opacity: 0, duration: 0.45, ease: "power2.in" },
        3.55,
      );
      tl.to(
        [divider, taglineEl, panel],
        { opacity: 0, y: -8, duration: 0.4, ease: "power2.in" },
        3.55,
      );
      tl.to(overlay, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, 3.55);
      tl.add(revealPage, 3.62);
    },
    [finish, revealPage],
  );

  const tryStart = useCallback(() => {
    if (!visible || startedRef.current) return;
    runIntro(false);
  }, [visible, runIntro]);

  useEffect(() => {
    if (!visible) return;
    document.documentElement.dataset.introPending = "1";
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearIntroPending();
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

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-bg"
      aria-hidden
    >
      <div
        ref={panelRef}
        className="relative flex flex-col items-center justify-center px-4 text-center"
      >
        <div className="relative w-[clamp(170px,48vw,190px)] sm:w-[clamp(220px,26vw,260px)]">
          <div
            ref={glowRef}
            className={`${styles.glow} pointer-events-none absolute left-1/2 top-1/2 z-0 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.32)_0%,rgba(245,158,11,0.1)_38%,transparent_68%)] blur-2xl`}
            aria-hidden
          />
          <svg
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden
          >
            <circle
              ref={ringRef}
              className={styles.ring}
              cx="100"
              cy="100"
              r="97"
              stroke="var(--accent)"
              strokeWidth={2.75}
              strokeLinecap="round"
            />
          </svg>
          <div
            ref={logoWrapRef}
            className={`${styles.logoWrap} relative z-[1] aspect-[546/510] w-full will-change-[transform,filter,opacity]`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={LOGO_1X}
              srcSet={`${LOGO_1X} 320w, ${LOGO_2X} 520w`}
              sizes="(min-width: 640px) 260px, 190px"
              alt=""
              width={520}
              height={485}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-contain"
              onLoad={onLogoReady}
              onError={onLogoError}
            />
          </div>
        </div>

        <hr
          ref={dividerRef}
          className={`${styles.divider} mt-6 h-px w-10 border-0 bg-accent/55 sm:mt-7 sm:w-12`}
          aria-hidden
        />
        <p
          ref={taglineRef}
          className={`${styles.tagline} mt-4 max-w-none whitespace-nowrap text-[clamp(0.58rem,2.65vw,0.875rem)] tracking-[0.05em] text-text-muted sm:mt-5 sm:tracking-[0.04em]`}
        >
          {tagline}
        </p>
      </div>
    </div>
  );
}