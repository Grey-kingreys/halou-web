import { APP_NAME } from "@/config/app";

// Heights of the five bars of the mark, with the color of each one.
const bars = [
  { height: "h-2", color: "bg-danger" },
  { height: "h-4", color: "bg-warning" },
  { height: "h-3", color: "bg-on-primary" },
  { height: "h-4", color: "bg-warning" },
  { height: "h-2", color: "bg-green-light" },
] as const;

/** Brand mark (decorative) next to the app name. */
export function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center gap-1 rounded-control bg-primary"
      >
        {bars.map((bar, index) => (
          <span key={index} className={`w-1 rounded-pill ${bar.height} ${bar.color}`} />
        ))}
      </span>
      <span className="text-heading font-bold text-text">{APP_NAME}</span>
    </div>
  );
}
