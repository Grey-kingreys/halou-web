import type { ReactNode } from "react";

type StatTileProps = {
  label: string;
  value: string;
  /** Short help under the number, or a small visual such as a progress bar. */
  children?: ReactNode;
};

/** Key figure: label above, large number aligned left, short help below. All tiles look the same. */
export function StatTile({ label, value, children }: StatTileProps) {
  return (
    <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-6">
      <p className="text-hint font-medium text-muted">{label}</p>
      <p className="text-stat font-bold text-text tabular-nums">{value}</p>
      {children}
    </div>
  );
}
