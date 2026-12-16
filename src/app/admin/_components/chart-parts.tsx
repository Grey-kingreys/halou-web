import { formatHours } from "./format";

/** The two series of every chart: hours collected (gold) and hours validated (dark green). */
export const series = [
  {
    key: "recorded",
    label: "Heures collectées",
    fill: "var(--kk-gold-bar)",
    stroke: "var(--kk-gold-text)",
    swatch: "border-gold-text bg-gold-bar",
  },
  {
    key: "validated",
    label: "Heures validées",
    fill: "var(--kk-primary)",
    stroke: "var(--kk-primary)",
    swatch: "border-primary bg-primary",
  },
] as const;

export const axisTick = { fill: "var(--kk-text-muted)", fontSize: 13 };

/** Legend above the plot: a swatch and the name of each series, so colour is never alone. */
export function ChartLegend() {
  return (
    <ul aria-hidden="true" className="flex flex-wrap gap-x-6 gap-y-2 text-hint text-text">
      {series.map((item) => (
        <li key={item.key} className="flex items-center gap-2">
          <span
            className={`h-3 w-3 rounded-pill border ${item.swatch}`}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

type TooltipEntry = { dataKey?: unknown; value?: unknown };

/** Hover box: the row name, then each series with its value in hours. */
export function ChartTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: unknown;
  payload?: readonly TooltipEntry[];
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="flex flex-col gap-1 rounded-control border border-border bg-surface px-3 py-2 text-hint text-text">
      <p className="font-semibold">{String(label ?? "")}</p>
      {series.map((item) => {
        const entry = payload.find((p) => p.dataKey === item.key);
        if (!entry) return null;
        return (
          <p key={item.key} className="flex items-center gap-2 tabular-nums">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-pill border ${item.swatch}`}
            />
            {item.label} : {formatHours(Number(entry.value ?? 0))}
          </p>
        );
      })}
    </div>
  );
}

/** Quiet placeholder where a chart has nothing to draw yet. */
export function ChartEmpty() {
  return (
    <p className="flex h-40 items-center justify-center text-hint text-muted">
      Pas encore de voix
    </p>
  );
}
