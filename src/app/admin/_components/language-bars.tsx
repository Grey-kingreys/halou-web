export type LanguageHours = {
  key: string;
  label: string;
  recorded: number;
  validated: number;
  recordedText: string;
  validatedText: string;
};

function width(value: number, max: number) {
  return max > 0 && value > 0 ? `${Math.max(2, Math.round((value / max) * 100))}%` : "0%";
}

/**
 * Two thin bars per language on one common scale: hours collected (gold)
 * and hours validated (green). The legend names both, and each bar has its
 * own figure at its tip, so colour is never the only way to tell them apart.
 */
export function LanguageBars({ rows }: { rows: LanguageHours[] }) {
  if (rows.length === 0) {
    return <p className="max-w-prose text-muted">Aucune langue n’est encore ouverte à la collecte.</p>;
  }
  const max = Math.max(...rows.flatMap((row) => [row.recorded, row.validated]), 0);
  return (
    <div className="flex flex-col gap-4">
      <ul aria-label="Légende" className="flex flex-wrap gap-x-6 gap-y-2 text-hint text-text">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-6 rounded-pill border border-border-control bg-gold-bar" />
          Heures collectées
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-6 rounded-pill bg-green-light" />
          Heures validées
        </li>
      </ul>
      <ul className="flex flex-col gap-4">
        {rows.map((row) => (
          <li key={row.key} className="flex flex-col gap-2">
            <p className="text-text">{row.label}</p>
            <div className="flex items-center gap-3">
              <div aria-hidden="true" className="h-2 min-w-0 flex-1">
                <div className="h-full rounded-pill border border-border-control bg-gold-bar" style={{ width: width(row.recorded, max) }} />
              </div>
              <span className="w-32 shrink-0 text-right text-hint font-semibold text-text tabular-nums">
                <span className="sr-only">Collectées : </span>
                {row.recordedText}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div aria-hidden="true" className="h-2 min-w-0 flex-1">
                <div className="h-full rounded-pill bg-green-light" style={{ width: width(row.validated, max) }} />
              </div>
              <span className="w-32 shrink-0 text-right text-hint font-semibold text-text tabular-nums">
                <span className="sr-only">Validées : </span>
                {row.validatedText}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
