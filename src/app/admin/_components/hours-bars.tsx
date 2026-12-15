export type BarRow = { key: string; label: string; value: number; text: string };

/**
 * Horizontal bars, longest first (or in the given order). Every bar has its value written next to
 * the label, so the length is never the only way to read the number.
 */
export function HoursBars({ rows, ordered = false }: { rows: BarRow[]; ordered?: boolean }) {
  // Rows with a natural order (age ranges) keep it; the others go longest first.
  const sorted = ordered ? rows : [...rows].sort((a, b) => b.value - a.value);
  const max = Math.max(...sorted.map((row) => row.value), 0);
  return (
    <ul className="flex flex-col gap-4">
      {sorted.map((row) => {
        const percent = max > 0 ? Math.max(2, Math.round((row.value / max) * 100)) : 0;
        return (
          <li key={row.key} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-text">{row.label}</span>
              <span className="text-hint font-semibold text-text tabular-nums">{row.text}</span>
            </div>
            <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-pill bg-border">
              <div className="h-full rounded-pill bg-green-light" style={{ width: `${percent}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
