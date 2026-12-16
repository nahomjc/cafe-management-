"use client";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BusyHoursHeatmap({
  rows,
}: {
  rows: { weekday: number; hour: number; orders: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.orders));
  const grid = new Map<string, number>();
  for (const r of rows) {
    grid.set(`${r.weekday}-${r.hour}`, r.orders);
  }

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-1" />
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h} className="p-1 font-normal text-text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS.map((day, dow) => (
            <tr key={day}>
              <td className="pr-2 text-text-muted">{day}</td>
              {Array.from({ length: 24 }, (_, hour) => {
                const n = grid.get(`${dow}-${hour}`) ?? 0;
                const intensity = n / max;
                return (
                  <td key={hour} className="p-0.5">
                    <div
                      title={`${n} orders`}
                      className="h-5 w-5 rounded-sm"
                      style={{
                        backgroundColor: `color-mix(in srgb, var(--color-accent) ${Math.round(intensity * 100)}%, var(--color-surface-2))`,
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}