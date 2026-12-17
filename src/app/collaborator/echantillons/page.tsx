import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadFailure } from "@/components/admin/load-failure";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { loadLanguages, loadSamples, type SampleTheme } from "@/lib/campaigns/data";
import { themeLabels } from "@/lib/labels";
import { isCreatableTheme, themeOptions } from "@/lib/missions/themes";
import { formatDuration } from "@/lib/voices/format";

export const metadata: Metadata = {
  title: "Échantillons",
};

type SearchParams = Promise<{ langue?: string; theme?: string }>;

async function Samples({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const languages = await loadLanguages();
  if (!languages.ok) return <LoadFailure failure={languages.failure} subject="les échantillons" />;
  if (languages.data.length === 0) {
    return (
      <EmptyState
        title="Aucune langue ouverte pour l’instant"
        description="Les échantillons apparaîtront dès qu’une langue sera ouverte à la collecte."
        actions={
          <Link href="/collaborator" className={buttonClasses({ variant: "secondary" })}>
            Revenir à mes campagnes
          </Link>
        }
      />
    );
  }
  const language = languages.data.find((item) => item.code === params.langue) ?? languages.data[0];
  const theme: SampleTheme | null = params.theme && isCreatableTheme(params.theme) ? params.theme : null;
  const samples = await loadSamples(language.code, theme);

  return (
    <div className="flex flex-col gap-6">
      <form method="get" className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="md:w-56">
          <SelectField
            name="langue"
            label="Langue"
            options={languages.data.map((item) => ({ value: item.code, label: item.name }))}
            defaultValue={language.code}
          />
        </div>
        <div className="md:w-56">
          <SelectField
            name="theme"
            label="Thème"
            options={[{ value: "", label: "Tous les thèmes" }, ...themeOptions]}
            defaultValue={theme ?? ""}
          />
        </div>
        <div>
          <Button type="submit">Écouter d’autres voix</Button>
        </div>
      </form>
      {!samples.ok ? (
        <LoadFailure failure={samples.failure} subject="les échantillons" />
      ) : samples.data.length === 0 ? (
        <EmptyState
          title={`Pas encore de voix validée en ${language.name}${theme ? ` sur le thème « ${themeLabels[theme]} »` : ""}`}
          description="Essayez un autre thème ou une autre langue. Vous pouvez aussi lancer une campagne : c’est elle qui fera venir les voix."
          actions={
            <>
              <Link href={`/collaborator/echantillons?langue=${language.code}`} className={buttonClasses({ variant: "secondary" })}>
                Tous les thèmes
              </Link>
              <Link href="/collaborator/nouvelle" className={buttonClasses()}>
                Nouvelle campagne
              </Link>
            </>
          }
        />
      ) : (
        <ul aria-label="Voix validées" className="flex flex-col">
          {samples.data.map((sample, index) => (
            <li key={sample.id} className="flex flex-col gap-2 border-b border-border py-4 last:border-b-0">
              <p className="font-semibold text-text">
                Voix {index + 1}
                <span className="font-normal text-muted">
                  {" "}
                  · {sample.theme ? (themeLabels[sample.theme] ?? sample.theme) : "Sans thème"} ·{" "}
                  {formatDuration(sample.durationMs)}
                </span>
              </p>
              {sample.promptTextFr ? <p className="text-hint text-muted">Demandé : « {sample.promptTextFr} »</p> : null}
              <audio
                controls
                preload="none"
                src={`/collaborator/echantillons/${sample.id}/audio`}
                aria-label={`Écouter la voix ${index + 1} en ${language.name}`}
                className="min-h-control w-full max-w-form"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SamplesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Écouter des échantillons"
        description="Quelques voix déjà écoutées et jugées bonnes, pour vous faire une idée avant de lancer une campagne. Rien n’est dit sur les personnes qui parlent."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement…</p>}>
        <Samples searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
