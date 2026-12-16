import { forwardRef, type SVGProps } from "react";
import styles from "@/components/brand/intro-loader.module.css";

const ORANGE = "#F7931E";
const GOLD = "#E4B04A";
const WHITE = "#F4F4F5";

/** Hand-tuned SVG mark for the intro — parts animate with GSAP (`intro-draw` / `intro-fill`). */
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
        <defs>
          <path
            id="barachiel-arc-top"
            d="M 32 108 A 68 68 0 0 1 168 108"
            fill="none"
          />
          <path
            id="barachiel-arc-bottom"
            d="M 48 124 A 52 52 0 0 0 152 124"
            fill="none"
          />
        </defs>

        <circle
          className={`intro-fill ${styles.fill}`}
          data-intro-part="disc"
          cx="100"
          cy="100"
          r="96"
          fill="#050505"
        />

        <circle
          className={`intro-draw ${styles.draw}`}
          data-intro-part="inner-ring"
          cx="100"
          cy="100"
          r="91"
          stroke={GOLD}
          strokeWidth="1.35"
        />

        <g
          className={`intro-fill ${styles.textReveal}`}
          data-intro-part="barachiel"
          fill={WHITE}
          fontFamily="var(--font-heading), system-ui, sans-serif"
          fontSize="13.5"
          fontWeight="800"
          letterSpacing="0.14em"
        >
          <text>
            <textPath href="#barachiel-arc-top" startOffset="50%" textAnchor="middle">
              BARACHIEL
            </textPath>
          </text>
        </g>

        <path
          className={`intro-fill ${styles.fill}`}
          data-intro-part="cup"
          d="M 74 74 C 74 60 126 60 126 74 L 122 104 C 122 114 78 114 78 104 Z"
          fill={ORANGE}
        />

        <path
          className={`intro-draw ${styles.draw}`}
          data-intro-part="saucer"
          d="M 62 116 Q 100 128 138 116"
          stroke={ORANGE}
          strokeWidth="3.25"
          strokeLinecap="round"
        />
        <path
          className={`intro-draw ${styles.draw}`}
          data-intro-part="saucer-line"
          d="M 54 118 Q 100 134 146 118"
          stroke={ORANGE}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.9"
        />

        <path
          className={`intro-draw ${styles.draw}`}
          data-intro-part="steam-a"
          d="M 94 66 C 90 56 96 46 93 36"
          stroke={WHITE}
          strokeWidth="2.35"
          strokeLinecap="round"
        />
        <path
          className={`intro-draw ${styles.draw}`}
          data-intro-part="steam-b"
          d="M 108 68 C 112 56 106 46 109 36"
          stroke={WHITE}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.92"
        />

        <g
          className={`intro-fill ${styles.textReveal}`}
          data-intro-part="coffee"
          fill={WHITE}
          fontFamily="var(--font-heading), system-ui, sans-serif"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="0.22em"
        >
          <text x="100" y="138" textAnchor="middle">
            C
            <tspan fill={ORANGE}>O</tspan>
            FFEE
          </text>
        </g>

        <circle
          className={`intro-fill ${styles.fill}`}
          data-intro-part="coffee-bean"
          cx="100"
          cy="135.5"
          r="3.2"
          fill="#111"
        />
        <ellipse
          className={`intro-fill ${styles.fill}`}
          data-intro-part="coffee-bean-mark"
          cx="100"
          cy="135.5"
          rx="1.1"
          ry="1.6"
          fill={WHITE}
          opacity="0.85"
          transform="rotate(-20 100 135.5)"
        />

        <g
          className={`intro-fill ${styles.textReveal}`}
          data-intro-part="amharic"
          fill={WHITE}
          fontFamily="var(--font-sans), 'Noto Sans Ethiopic', sans-serif"
          fontSize="12"
          fontWeight="600"
        >
          <text>
            <textPath href="#barachiel-arc-bottom" startOffset="50%" textAnchor="middle">
              ባራኪኤል
            </textPath>
          </text>
        </g>
      </svg>
    );
  },
);