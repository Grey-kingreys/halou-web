import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { LogoutButton } from "@/components/logout-button";
import { callApi } from "@/lib/api/client";
import { failureMessages } from "@/lib/api/failures";
import type { components } from "@/lib/api/schema";
import { ageRangeLabels, genderLabels, languageLabels } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Statistiques",
};

type Stats = components["schemas"]["StatsDto"];
type Bucket = components["schemas"]["StatsBucketDto"];

const dimensions = [
  { key: "language", label: "Langue", field: "byLanguage", labels: languageLabels },
  { key: "region", label: "Région", field: "byRegion", labels: undefined },
  { key: "gender", label: "Genre", field: "byGender", labels: genderLabels },
  { key: "age", label: "Âge", field: "byAgeRange", labels: ageRangeLabels },
] as const satisfies readonly {
  key: string;
  label: string;
  field: keyof Stats;
  labels: Record<string, string> | undefined;
}[];

type Dimension = (typeof dimensions)[number];

const hours = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

function formatHours(value: number) {
  return `${hours.format(value)} h`;
}

function bucketLabel(dimension: Dimension, bucket: Bucket) {
  const labels: Record<string, string> | undefined = dimension.labels;
  return labels?.[bucket.key] ?? bucket.key;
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

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-hint text-muted">{label}</p>
      <p className="text-stat font-semibold text-text">{value}</p>
    </Card>
  );
}

function SeeMissions() {
  return (
    <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
      Voir les missions
    </Link>
  );
}

function StatsFigures({ stats, dimension }: { stats: Stats; dimension: Dimension }) {
  const buckets = stats[dimension.field];
  if (stats.totalCollectedHours === 0 && buckets.length === 0) {
    return (
      <EmptyState
        title="Aucune voix collectée pour l’instant"
        description="Les chiffres apparaîtront dès que les contributeurs enverront leurs premiers enregistrements. Vérifiez que des missions sont en cours."
        actions={<SeeMissions />}
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Figure label="Heures collectées" value={formatHours(stats.totalCollectedHours)} />
        <Figure label="Heures validées" value={formatHours(stats.totalValidatedHours)} />
      </div>
      {buckets.length === 0 ? (
        <EmptyState
          title={`Pas encore de répartition par ${dimension.label.toLowerCase()}`}
          description="Les heures collectées n’ont pas encore pu être classées selon ce critère. Choisissez une autre répartition ci-dessus, ou vérifiez les missions en cours."
          actions={<SeeMissions />}
        />
      ) : (
        <Card>
          <table className="w-full text-left">
            <caption className="pb-4 text-left font-semibold text-text">
              Répartition par {dimension.label.toLowerCase()}
            </caption>
            <thead>
              <tr className="border-b border-border text-hint text-muted">
                <th scope="col" className="py-2 font-semibold">
                  {dimension.label}
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Collectées
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Validées
                </th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((bucket) => (
                <tr key={bucket.key} className="border-b border-border last:border-b-0">
                  <th scope="row" className="py-3 font-normal">
                    {bucketLabel(dimension, bucket)}
                  </th>
                  <td className="py-3 text-right">{formatHours(bucket.collectedHours)}</td>
                  <td className="py-3 text-right">{formatHours(bucket.validatedHours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

async function StatsView({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const { par } = await searchParams;
  const dimension = dimensions.find((d) => d.key === par) ?? dimensions[0];
  const result = await callApi((api) => api.GET("/api/v1/stats"));

  let content;
  if (result.ok) {
    content = <StatsFigures stats={result.data} dimension={dimension} />;
  } else if (result.failure === "not-ready") {
    content = (
      <EmptyState
        title="Les statistiques arrivent bientôt"
        description="Le calcul des heures collectées et validées n’est pas encore en place. En attendant, vous pouvez préparer les missions des contributeurs."
        actions={<SeeMissions />}
      />
    );
  } else {
    content = (
      <Notice
        tone="danger"
        title="Impossible d’afficher les statistiques pour le moment"
        action={result.failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[result.failure]}
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <DimensionFilter active={dimension} />
      {content}
    </div>
  );
}

export default function StatsPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Statistiques"
        description="Heures de voix collectées et validées, par langue, région, genre et âge."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des chiffres…</p>}>
        <StatsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
