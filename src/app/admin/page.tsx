import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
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
import { LatestVoices } from "./_components/latest-voices";
import { StatTile } from "./_components/stat-tile";

export const metadata: Metadata = {
  title: "Statistiques",
};

type Stats = components["schemas"]["DashboardOut"];
type BreakdownRow = components["schemas"]["BreakdownRow"];

type Row = { key: string; label: string; recorded: number; cells: string[] };
type Table = { columns: string[]; rows: Row[] };

const dimensions = [
  { key: "language", label: "Langue" },
  { key: "region", label: "Région" },
  { key: "gender", label: "Genre" },
  { key: "age", label: "Âge" },
  { key: "mode", label: "Parcours" },
] as const;

type Dimension = (typeof dimensions)[number];

const hours = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const counts = new Intl.NumberFormat("fr-FR");

function formatHours(value: number) {
  return `${hours.format(value)} h`;
}

function breakdownRows(rows: BreakdownRow[], labels: Record<string, string>): Row[] {
  return rows.map((row) => ({
    key: row.key,
    label: labelOf(labels, row.key),
    recorded: row.hoursRecorded,
    cells: [
      formatHours(row.hoursRecorded),
      formatHours(row.hoursValidated),
      counts.format(row.recordings),
    ],
  }));
}

/** Rows of the breakdown table: hours collected and validated, and recordings, per criterion. */
function tableFor(stats: Stats, dimension: Dimension): Table {
  const columns = ["Collectées", "Validées", "Enregistrements"];
  switch (dimension.key) {
    case "language":
      return {
        columns,
        rows: stats.languages.map((language) => ({
          key: language.code,
          label: language.name,
          recorded: language.hoursRecorded,
          cells: [
            formatHours(language.hoursRecorded),
            formatHours(language.hoursValidated),
            counts.format(language.recordings),
          ],
        })),
      };
    case "region":
      return { columns, rows: breakdownRows(stats.breakdowns.regions, regionLabels) };
    case "gender":
      return { columns, rows: breakdownRows(stats.breakdowns.genders, genderLabels) };
    case "age":
      return { columns, rows: breakdownRows(stats.breakdowns.ageRanges, ageRangeLabels) };
    case "mode":
      return { columns, rows: breakdownRows(stats.breakdowns.modes, modeLabels) };
  }
}

function DimensionFilter({ active }: { active: Dimension }) {
  return (
    <nav aria-label="Répartition des chiffres" className="flex flex-wrap items-center gap-2">
      <span className="text-hint font-semibold text-muted">Répartition par</span>
      {dimensions.map((dimension) => {
        const isActive = dimension.key === active.key;
        return (
          <Link
            key={dimension.key}
            href={dimension.key === "language" ? "/admin" : `/admin?par=${dimension.key}`}
            aria-current={isActive ? "true" : undefined}
            className={buttonClasses({
              variant: isActive ? "primary" : "secondary",
              size: "sm",
            })}
          >
            {dimension.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SeeMissions() {
  return (
    <Link href="/admin/missions" className={buttonClasses()}>
      Voir les missions
    </Link>
  );
}

function Breakdown({ table, dimension }: { table: Table; dimension: Dimension }) {
  const label = dimension.label.toLowerCase();
  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Heures collectées par {label}</h2>
        <DimensionFilter active={dimension} />
      </div>
      {table.rows.length === 0 ? (
        <p className="max-w-prose text-muted">
          Les enregistrements n’ont pas encore pu être classés par {label}. Choisissez une autre
          répartition ci-dessus.
        </p>
      ) : (
        <>
          <HoursBars
            rows={table.rows.map((row) => ({
              key: row.key,
              label: row.label,
              value: row.recorded,
              text: formatHours(row.recorded),
            }))}
          />
          <details>
            <summary className="cursor-pointer text-hint font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              Voir le détail en tableau
            </summary>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <caption className="sr-only">Répartition par {label}</caption>
                <thead>
                  <tr className="border-b border-border text-hint text-muted">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {dimension.label}
                    </th>
                    {table.columns.map((column) => (
                      <th
                        key={column}
                        scope="col"
                        className="px-2 py-2 text-right font-semibold whitespace-nowrap"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row) => (
                    <tr key={row.key} className="border-b border-border last:border-b-0">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        {row.label}
                      </th>
                      {row.cells.map((cell, index) => (
                        <td
                          key={table.columns[index]}
                          className="px-2 py-3 text-right tabular-nums whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </Card>
  );
}

function StatsFigures({ stats, dimension }: { stats: Stats; dimension: Dimension }) {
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
      <div className={`grid items-start gap-6 ${empty ? "" : "xl:grid-cols-2"}`}>
        {empty ? null : <Breakdown table={tableFor(stats, dimension)} dimension={dimension} />}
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
    </div>
  );
}

async function StatsView({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const { par } = await searchParams;
  const dimension = dimensions.find((d) => d.key === par) ?? dimensions[0];
  const result = await callApi((api) => api.GET("/api/v1/admin/dashboard"));

  if (result.ok) return <StatsFigures stats={result.data} dimension={dimension} />;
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

export default function StatsPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Statistiques"
        description="Heures de voix collectées et validées par langue, région, genre, âge et parcours (sans compte ou Challenger), avec le nombre d’enregistrements."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des chiffres…</p>}>
        <StatsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
