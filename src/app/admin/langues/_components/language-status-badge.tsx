/** Collection state of a language in words; the border color is only a second cue. */
export function LanguageStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control border px-2 py-1 text-hint font-semibold ${
        active ? "border-primary text-primary" : "border-border-control text-muted"
      }`}
    >
      {active ? "Active" : "Brouillon"}
    </span>
  );
}
