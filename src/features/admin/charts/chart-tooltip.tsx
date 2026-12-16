"use client";

import { CHART, santimToEtbLabel } from "@/lib/charts/admin-chart-theme";

type TooltipPayload = {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
};

export function ChartTooltipBox({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: readonly TooltipPayload[];
  label?: string | number;
  valueFormatter?: (value: number, name?: string) => string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-[var(--radius-md)] border px-3 py-2 text-xs shadow-lg"
      style={{
        background: CHART.tooltipBg,
        borderColor: CHART.tooltipBorder,
      }}
    >
      {label ? (
        <p className="mb-1.5 font-medium text-text">{String(label)}</p>
      ) : null}
      <ul className="flex flex-col gap-1">
        {payload.map((entry) => {
          const raw = Number(entry.value ?? 0);
          const text = valueFormatter
            ? valueFormatter(raw, entry.name)
            : String(raw);
          return (
            <li key={entry.dataKey ?? entry.name} className="flex items-center gap-2">
              <span
                className="size-2 rounded-full"
                style={{ background: entry.color ?? CHART.accent }}
              />
              <span className="text-text-muted">{entry.name}</span>
              <span className="ml-auto font-semibold tabular-nums text-text">
                {text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function etbTooltipValue(value: number, name?: string): string {
  if (name?.toLowerCase().includes("order") && !name.includes("ETB")) {
    return String(value);
  }
  return `ETB ${santimToEtbLabel(value)}`;
}