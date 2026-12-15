type ProgressBarProps = {
  value: number;
  max: number;
  /** Says what the bar measures, for screen readers. */
  label: string;
};

/** Thin bar showing how far a count is from its goal (capped at the goal). */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-2 w-full overflow-hidden rounded-pill border border-border-control bg-neutral-soft box-content"
    >
      <div className="h-full rounded-pill bg-gold-bar" style={{ width: `${percent}%` }} />
    </div>
  );
}
