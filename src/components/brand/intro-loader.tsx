"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BarachielIntroLogo } from "@/components/brand/barachiel-intro-logo";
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
    opacity: 1,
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
  const logoStageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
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
      const stage = logoStageRef.current;
      const svg = logoRef.current;
      const photo = photoRef.current;
      const divider = dividerRef.current;
      const taglineEl = taglineRef.current;
      if (!overlay || !panel || !stage || !svg || !photo || !divider || !taglineEl) {
        finish();
        return;
      }

      const page = pageContentEl();
      if (page) gsap.set(page, { opacity: 0 });

      const part = (name: string) =>
        svg.querySelector<SVGElement>(`[data-intro-part="${name}"]`);

      const draws = gsap.utils.toArray<SVGGeometryElement>(".intro-draw", svg);
      draws.forEach((el) => prepStroke(el));

      gsap.set(overlay, { opacity: 1 });
      gsap.set(panel, { opacity: 1, y: 0 });
      gsap.set(stage, { scale: 1, transformOrigin: "50% 50%" });
      gsap.set(glowRef.current, { opacity: reduced ? 0.8 : 0 });
      gsap.set(photo, { opacity: reduced ? 1 : 0 });
      gsap.set(svg, { opacity: reduced ? 0 : 1 });
      gsap.set(divider, { opacity: 0, y: 10 });
      gsap.set(taglineEl, { opacity: 0, y: 10 });

      const textParts = new Set(["barachiel", "coffee", "amharic"]);
      const allFills = gsap.utils.toArray<SVGElement>(".intro-fill", svg);
      const shapeFills = allFills.filter(
        (el) => !textParts.has(el.getAttribute("data-intro-part") ?? ""),
      );
      const texts = allFills.filter((el) =>
        textParts.has(el.getAttribute("data-intro-part") ?? ""),
      );

      if (!reduced) {
        gsap.set(shapeFills, { opacity: 0, scale: 0.88, transformOrigin: "50% 50%" });
        gsap.set(texts, { opacity: 0, y: 6 });
      }

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });
      timelineRef.current = tl;

      const drawPart = (name: string, duration: number, position?: string | number) => {
        const el = part(name);
        if (!el?.classList.contains("intro-draw")) return;
        tl.to(el, { strokeDashoffset: 0, duration }, position ?? ">-0.12");
      };

      const revealFill = (name: string, duration: number, position?: string | number) => {
        const el = part(name);
        if (!el) return;
        const isText =
          name === "barachiel" || name === "coffee" || name === "amharic";
        if (isText) {
          tl.to(el, { opacity: 1, y: 0, duration }, position ?? ">-0.1");
        } else {
          tl.to(
            el,
            { opacity: 1, scale: 1, duration, ease: "back.out(1.35)" },
            position ?? ">-0.1",
          );
        }
      };

      if (reduced) {
        gsap.set(shapeFills, { opacity: 1, scale: 1 });
        gsap.set(texts, { opacity: 1, y: 0 });
        tl.to(divider, { opacity: 1, y: 0, duration: 0.2 }, 0);
        tl.to(taglineEl, { opacity: 1, y: 0, duration: 0.2 }, 0.05);
        tl.to({}, { duration: 0.4 });
        tl.to(stage, { scale: 1.06, opacity: 0, duration: 0.3, ease: "power2.in" }, ">");
        tl.to(overlay, { opacity: 0, duration: 0.3, ease: "power2.in" }, "<");
        tl.add(revealPage, "<0.08");
        return;
      }

      revealFill("disc", 0.35, 0);
      drawPart("inner-ring", 0.55, 0.15);
      revealFill("barachiel", 0.45, 0.45);
      revealFill("cup", 0.45, 0.72);
      drawPart("saucer", 0.32, 0.95);
      drawPart("saucer-line", 0.28);
      drawPart("steam-a", 0.38, 1.18);
      drawPart("steam-b", 0.35, 1.32);
      revealFill("coffee", 0.38, 1.48);
      revealFill("coffee-bean", 0.22, 1.58);
      revealFill("coffee-bean-mark", 0.18, 1.62);
      revealFill("amharic", 0.42, 1.72);

      tl.to(glowRef.current, { opacity: 0.88, duration: 0.6, ease: "sine.out" }, 0.5);

      tl.to(svg, { opacity: 0, duration: 0.36, ease: "power1.inOut" }, 2.12);
      tl.to(photo, { opacity: 1, duration: 0.36, ease: "power1.inOut" }, 2.12);

      tl.to(divider, { opacity: 1, y: 0, duration: 0.42 }, 2.35);
      tl.to(taglineEl, { opacity: 1, y: 0, duration: 0.45 }, 2.48);

      tl.to(stage, { scale: 1.03, duration: 0.65, ease: "sine.inOut" }, 2.85);

      tl.to({}, { duration: 0.35 }, 3.2);

      tl.to(
        stage,
        { scale: 1.08, opacity: 0, duration: 0.45, ease: "power2.in" },
        3.55,
      );
      tl.to(
        [divider, taglineEl],
        { opacity: 0, y: -6, duration: 0.4, ease: "power2.in" },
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

  const onPhotoReady = () => {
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
        <div
          ref={logoStageRef}
          className="relative w-[clamp(170px,48vw,190px)] sm:w-[clamp(220px,26vw,260px)]"
        >
          <div
            ref={glowRef}
            className={`${styles.glow} pointer-events-none absolute left-1/2 top-[46%] z-0 h-[115%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(247,147,30,0.3)_0%,rgba(245,158,11,0.1)_40%,transparent_68%)] blur-2xl`}
            aria-hidden
          />
          <div className="relative aspect-square w-full">
            <BarachielIntroLogo
              ref={logoRef}
              className="absolute inset-0 h-full w-full"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={photoRef}
              src={LOGO_1X}
              srcSet={`${LOGO_1X} 320w, ${LOGO_2X} 520w`}
              sizes="(min-width: 640px) 260px, 190px"
              alt=""
              width={520}
              height={485}
              decoding="async"
              fetchPriority="high"
              className={`${styles.stagePhoto} absolute inset-0 h-full w-full object-contain`}
              onLoad={onPhotoReady}
              onError={onPhotoReady}
            />
          </div>
        </div>

        <hr
          ref={dividerRef}
          className={`${styles.divider} mt-6 h-px w-10 border-0 bg-[#E4B04A]/60 sm:mt-7 sm:w-12`}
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