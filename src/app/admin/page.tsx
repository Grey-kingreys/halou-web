import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { PermissionGate } from "@/components/admin/permission-gate";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { RetryButton } from "@/components/ui/retry-button";
import { LogoutButton } from "@/components/logout-button";
import { callApi } from "@/lib/api/client";
import { failureMessages } from "@/lib/api/failures";
import type { components } from "@/lib/api/schema";
import { ageRangeLabels, genderLabels, labelOf, modeLabels, regionLabels } from "@/lib/labels";
import { GettingStarted } from "./_components/getting-started";
import { HoursBars } from "./_components/hours-bars";
import { LanguageBars } from "./_components/language-bars";
import { LatestVoices } from "./_components/latest-voices";
import { StatTile } from "./_components/stat-tile";

export const metadata: Metadata = {
  title: "Statistiques",
};

type Stats = components["schemas"]["DashboardOut"];
type BreakdownRow = components["schemas"]["BreakdownRow"];

type Row = { key: string; label: string; recorded: number; validated: number; recordings: number };

const dimensions = [
  { title: "Par région", noun: "région", pick: (s: Stats) => s.breakdowns.regions, labels: regionLabels, ordered: false },
  { title: "Par genre", noun: "genre", pick: (s: Stats) => s.breakdowns.genders, labels: genderLabels, ordered: false },
  { title: "Par âge", noun: "âge", pick: (s: Stats) => s.breakdowns.ageRanges, labels: ageRangeLabels, ordered: true },
  { title: "Par parcours", noun: "parcours", pick: (s: Stats) => s.breakdowns.modes, labels: modeLabels, ordered: false },
];

const hours = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const counts = new Intl.NumberFormat("fr-FR");

/** Hours, or minutes while the total is under an hour (early collections hold seconds, not hours). */
function formatHours(value: number) {
  if (value > 0 && value < 1) {
    const minutes = Math.round(value * 60);
    return minutes < 1 ? "moins d’1 min" : `${minutes} min`;
  }
  return `${hours.format(value)} h`;
}

function toRows(rows: BreakdownRow[], labels: Record<string, string>): Row[] {
  return rows.map((row) => ({
    key: row.key,
    label: labelOf(labels, row.key),
    recorded: row.hoursRecorded,
    validated: row.hoursValidated,
    recordings: row.recordings,
  }));
}

/** Alternative to a chart: the same numbers as a table, for screen readers and for exact reading. */
function DetailTable({ firstColumn, rows }: { firstColumn: string; rows: Row[] }) {
  return (
    <details>
      <summary className="cursor-pointer text-hint font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        Voir le détail en tableau
      </summary>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Heures et enregistrements par {firstColumn.toLowerCase()}</caption>
          <thead>
            <tr className="border-b border-border text-hint text-muted">
              <th scope="col" className="py-2 pr-4 font-semibold">
                {firstColumn}
              </th>
              {["Collectées", "Validées", "Enregistrements"].map((column) => (
                <th key={column} scope="col" className="px-2 py-2 text-right font-semibold whitespace-nowrap">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-border last:border-b-0">
                <th scope="row" className="py-3 pr-4 font-normal">
                  {row.label}
                </th>
                <td className="px-2 py-3 text-right tabular-nums whitespace-nowrap">{formatHours(row.recorded)}</td>
                <td className="px-2 py-3 text-right tabular-nums whitespace-nowrap">{formatHours(row.validated)}</td>
                <td className="px-2 py-3 text-right tabular-nums whitespace-nowrap">{counts.format(row.recordings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function SeeMissions() {
  return (
    <Link href="/admin/missions" className={buttonClasses()}>
      Voir les missions
    </Link>
  );
}

function ChartCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading font-bold text-text">{title}</h2>
        <p className="text-hint text-muted">{description}</p>
      </div>
      {children}
    </Card>
  );
}

function LanguageChart({ stats }: { stats: Stats }) {
  const rows: Row[] = stats.languages.map((language) => ({
    key: language.code,
    label: language.name,
    recorded: language.hoursRecorded,
    validated: language.hoursValidated,
    recordings: language.recordings,
  }));
  return (
    <ChartCard
      title="Heures collectées et validées par langue"
      description="Les voix reçues, et la part déjà contrôlée et validée."
    >
      <LanguageBars
        rows={rows.map((row) => ({
          key: row.key,
          label: row.label,
          recorded: row.recorded,
          validated: row.validated,
          recordedText: formatHours(row.recorded),
          validatedText: formatHours(row.validated),
        }))}
      />
      <DetailTable firstColumn="Langue" rows={rows} />
    </ChartCard>
  );
}

function BreakdownChart({ stats, dimension }: { stats: Stats; dimension: (typeof dimensions)[number] }) {
  const rows = toRows(dimension.pick(stats), dimension.labels);
  return (
    <ChartCard title={`Heures collectées ${dimension.title.toLowerCase()}`} description="Toutes les voix reçues, validées ou non.">
      {rows.length === 0 ? (
        <p className="max-w-prose text-muted">
          Les voix reçues n’ont pas encore pu être classées par {dimension.noun}. Ce graphique se remplira avec les
          prochains enregistrements.
        </p>
      ) : (
        <>
          <HoursBars
            ordered={dimension.ordered}
            rows={rows.map((row) => ({
              key: row.key,
              label: row.label,
              value: row.recorded,
              text: formatHours(row.recorded),
            }))}
          />
          <DetailTable firstColumn={dimension.title.replace("Par ", "").replace(/^./, (c) => c.toUpperCase())} rows={rows} />
        </>
      )}
    </ChartCard>
  );
}

function StatsFigures({ stats }: { stats: Stats }) {
  const percent =
    stats.hoursRecorded > 0 ? Math.round((stats.hoursValidated / stats.hoursRecorded) * 100) : 0;
  const empty = stats.hoursRecorded === 0;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Heures collectées" value={formatHours(stats.hoursRecorded)}>
          <p className="text-hint text-muted">Toutes les voix reçues</p>
        </StatTile>
        <StatTile label="Heures validées" value={formatHours(stats.hoursValidated)}>
          <p className="text-hint font-semibold text-success-text">
            {percent} % des heures collectées
          </p>
          <ProgressBar
            value={stats.hoursValidated}
            max={stats.hoursRecorded}
            label="Part des heures collectées qui sont validées"
          />
        </StatTile>
        <StatTile label="Enregistrements" value={counts.format(stats.recordings)}>
          <p className="text-hint text-muted">Voix envoyées</p>
        </StatTile>
        <StatTile label="Contributeurs" value={counts.format(stats.contributors)}>
          <p className="text-hint text-muted">Personnes qui ont enregistré</p>
        </StatTile>
      </div>
      {empty ? <GettingStarted /> : null}
      {empty ? null : (
        <>
          <LanguageChart stats={stats} />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {dimensions.map((dimension) => (
              <BreakdownChart key={dimension.title} stats={stats} dimension={dimension} />
            ))}
          </div>
        </>
      )}
      <Suspense
        fallback={
          <p role="status" className="text-muted">
            Chargement des dernières voix…
          </p>
        }
      >
        <LatestVoices />
      </Suspense>
    </div>
  );
}

async function StatsView() {
  const result = await callApi((api) => api.GET("/api/v1/admin/dashboard"));

  if (result.ok) return <StatsFigures stats={result.data} />;
  if (result.failure === "not-ready") {
    return (
      <EmptyState
        title="Les statistiques arrivent bientôt"
        description="Le calcul des heures collectées et validées n’est pas encore en place. En attendant, vous pouvez préparer les missions des contributeurs."
        actions={<SeeMissions />}
      />
    );
  }
  return (
    <Notice
      tone="danger"
      title="Impossible d’afficher les statistiques pour le moment"
      action={result.failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
    >
      {failureMessages[result.failure]}
    </Notice>
  );
}

export default function StatsPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Statistiques"
        description="Heures de voix collectées et validées par langue, région, genre, âge et parcours (sans compte ou Challenger), avec le nombre d’enregistrements."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des chiffres…</p>}>
        <PermissionGate permission="dashboard:read" what="les statistiques">
          <StatsView />
        </PermissionGate>
      </Suspense>
    </main>
  );
}

