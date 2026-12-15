/** Collection state of a language in words; the tint is only a second cue. */
export function LanguageStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-control px-3 py-1 text-hint font-semibold ${
        active ? "bg-success-soft text-success-text" : "bg-neutral-soft text-muted"
      }`}
    >
      {active ? "Active" : "Brouillon"}
    </span>
  );
}
