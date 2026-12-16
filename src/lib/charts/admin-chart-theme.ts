/** Recharts tokens aligned with globals.css */
export const CHART = {
  accent: "#f59e0b",
  accentMuted: "rgba(245, 158, 11, 0.35)",
  grid: "#2c2c31",
  tick: "#71717a",
  tooltipBg: "#1a1a1c",
  tooltipBorder: "#3a3a41",
  series: ["#f59e0b", "#3b82f6", "#22c55e", "#a78bfa", "#f472b6", "#38bdf8"],
} as const;

export function santimToEtbLabel(santim: number): string {
  return (santim / 100).toLocaleString(undefined, { maximumFractionDigits: 0 });
}