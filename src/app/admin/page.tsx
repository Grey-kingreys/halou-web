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
import { DailyChart } from "@/components/charts/daily-chart";
import { counts, formatHours } from "@/components/charts/format";
import { HoursChart, type HoursRow } from "./_components/hours-chart";
import { LatestVoices } from "./_components/latest-voices";
import { StatTile } from "./_components/stat-tile";

export const metadata: Metadata = {
  title: "Statistiques",
};

type Stats = components["schemas"]["DashboardOut"];
type BreakdownRow = components["schemas"]["BreakdownRow"];

type Row = HoursRow & { recordings: number };

const dimensions = [
  { title: "Par région", column: "Région", pick: (s: Stats) => s.breakdowns.regions, labels: regionLabels, ordered: false },
  { title: "Par genre", column: "Genre", pick: (s: Stats) => s.breakdowns.genders, labels: genderLabels, ordered: false },
  { title: "Par âge", column: "Âge", pick: (s: Stats) => s.breakdowns.ageRanges, labels: ageRangeLabels, ordered: true },
  { title: "Par parcours", column: "Parcours", pick: (s: Stats) => s.breakdowns.modes, labels: modeLabels, ordered: false },
];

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
      <summary className="min-h-control cursor-pointer py-3 text-hint font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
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

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    // min-w-0: an open detail table scrolls inside the card instead of widening the page.
    <Card className="flex min-w-0 flex-col gap-4">
      <h2 className="text-heading font-bold text-text">{title}</h2>
      {children}
    </Card>
  );
}

function RowsChart({ title, column, rows, ordered = false }: { title: string; column: string; rows: Row[]; ordered?: boolean }) {
  return (
    <ChartCard title={title}>
      <HoursChart title={title} ordered={ordered} rows={rows} />
      {rows.some((row) => row.recordings > 0) ? <DetailTable firstColumn={column} rows={rows} /> : null}
    </ChartCard>
  );
}

function StatsFigures({ stats }: { stats: Stats }) {
  const percent =
    stats.hoursRecorded > 0 ? Math.round((stats.hoursValidated / stats.hoursRecorded) * 100) : 0;
  const empty = stats.recordings === 0;
  const languages: Row[] = stats.languages.map((language) => ({
    key: language.code,
    label: language.name,
    recorded: language.hoursRecorded,
    validated: language.hoursValidated,
    recordings: language.recordings,
  }));
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Heures collectées" value={formatHours(stats.hoursRecorded)} />
        <StatTile label="Heures validées" value={formatHours(stats.hoursValidated)}>
          <p className="text-hint font-semibold text-success-text">{percent} %</p>
          <ProgressBar
            value={stats.hoursValidated}
            max={stats.hoursRecorded}
            label="Part des heures collectées qui sont validées"
          />
        </StatTile>
        <StatTile label="Enregistrements" value={counts.format(stats.recordings)} />
        <StatTile label="Contributeurs" value={counts.format(stats.contributors)} />
      </div>
      {empty ? (
        <EmptyState
          title="Aucune voix pour l’instant"
          description="Publiez une mission : les voix et les graphiques apparaîtront ici."
          actions={
            <>
              <SeeMissions />
              <Link href="/admin/voix" className={buttonClasses({ variant: "secondary" })}>
                Voir les voix
              </Link>
            </>
          }
        />
      ) : (
        <>
          <ChartCard title="Heures par jour, 30 derniers jours">
            <DailyChart
              rows={stats.daily.map((day) => ({
                date: day.date,
                recorded: day.hoursRecorded,
                validated: day.hoursValidated,
              }))}
            />
          </ChartCard>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <RowsChart title="Par langue" column="Langue" rows={languages} />
            {dimensions.map((dimension) => (
              <RowsChart
                key={dimension.title}
                title={dimension.title}
                column={dimension.column}
                ordered={dimension.ordered}
                rows={toRows(dimension.pick(stats), dimension.labels)}
              />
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
      <PageHeader title="Statistiques" />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des chiffres…</p>}>
        <PermissionGate permission="dashboard:read" what="les statistiques">
          <StatsView />
        </PermissionGate>
      </Suspense>
    </main>
  );
}
