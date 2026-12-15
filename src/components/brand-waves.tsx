// Three sound waves in the colors of the Guinean flag (red, gold, green): large but quiet.
const waves = [
  { path: "M0 40 C 60 0, 120 80, 180 40 S 300 0, 360 40 S 480 80, 540 40", stroke: "stroke-danger", opacity: "opacity-60" },
  { path: "M0 80 C 60 40, 120 120, 180 80 S 300 40, 360 80 S 480 120, 540 80", stroke: "stroke-warning", opacity: "opacity-60" },
  { path: "M0 120 C 60 80, 120 160, 180 120 S 300 80, 360 120 S 480 160, 540 120", stroke: "stroke-success", opacity: "opacity-60" },
] as const;

/** Decorative waves of the brand panel. */
export function BrandWaves({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 540 160"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      className={className}
    >
      {waves.map((wave) => (
        <path key={wave.stroke} d={wave.path} className={`${wave.stroke} ${wave.opacity}`} />
      ))}
    </svg>
  );
}
