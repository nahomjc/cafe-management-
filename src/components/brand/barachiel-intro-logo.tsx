import { forwardRef, type SVGProps } from "react";

/** Inline mark for the intro loader — stroke groups are animated with GSAP. */
export const BarachielIntroLogo = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement>>(
  function BarachielIntroLogo({ className, ...props }, ref) {
    return (
      <svg
        ref={ref}
        className={className}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="barachiel-intro-logo-title"
        {...props}
      >
        <title id="barachiel-intro-logo-title">Barachiel Coffee</title>
        <circle
          className="intro-draw"
          data-intro-part="ring"
          cx="100"
          cy="100"
          r="88"
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
        <path
          className="intro-draw"
          data-intro-part="saucer"
          d="M 58 118 Q 100 132 142 118"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          className="intro-draw"
          data-intro-part="saucer-line"
          d="M 48 118 Q 100 138 152 118"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          className="intro-fill"
          data-intro-part="cup"
          d="M 72 78 C 72 62 128 62 128 78 L 124 108 C 124 118 76 118 76 108 Z"
          fill="var(--accent)"
        />
        <path
          className="intro-draw"
          data-intro-part="steam-light"
          d="M 92 52 C 88 42 96 32 92 22"
          stroke="#f4f4f5"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="intro-draw"
          data-intro-part="steam-accent"
          d="M 112 54 C 116 44 108 34 112 24"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          className="intro-fill"
          data-intro-part="bean-ring"
          cx="128"
          cy="148"
          r="10"
          fill="var(--accent)"
        />
        <ellipse
          className="intro-fill"
          data-intro-part="bean"
          cx="128"
          cy="148"
          rx="3.5"
          ry="5"
          fill="var(--bg)"
          transform="rotate(-25 128 148)"
        />
      </svg>
    );
  },
);