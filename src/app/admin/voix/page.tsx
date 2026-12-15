import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { failureMessages } from "@/lib/api/failures";
import type { Mission, MissionLanguage } from "@/lib/missions/group";
import { loadVoices, PAGE_SIZE, type Voice, type VoiceFilters } from "@/lib/voices/data";
import { formatDate, formatDuration } from "@/lib/voices/format";
import { voiceStatusFilters, voiceStatusLabels } from "@/lib/voices/status";
import { MissionImage } from "../missions/_components/mission-image";
import { VoiceStatusBadge } from "./_components/voice-status-badge";

export const metadata: Metadata = {
  title: "Voix",
};

type SearchParams = Promise<{ status?: string; language?: string; mission?: string; page?: string }>;

const counts = new Intl.NumberFormat("fr-FR");

function filtersOf(params: Awaited<SearchParams>): VoiceFilters {
  const page = Number.parseInt(params.page ?? "1", 10);
  return {
    status: params.status ?? "",
    language: params.language ?? "",
    mission: params.mission ?? "",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function hrefFor(filters: VoiceFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.status) query.set("status", filters.status);
  if (filters.language) query.set("language", filters.language);
  if (filters.mission) query.set("mission", filters.mission);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/admin/voix?${text}` : "/admin/voix";
}

function VoiceRow({
  voice,
  mission,
  languageName,
}: {
  voice: Voice;
  mission: Mission | undefined;
  languageName: string;
}) {
  const title = mission?.title ?? "Mission supprimée";
  return (
    <li className="flex flex-col gap-4 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center">
      <MissionImage src={mission?.imageUrl ?? null} alt={`Image de la mission « ${title} »`} size="thumb" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/admin/voix/${voice.id}`}
          className="font-semibold text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {title}
        </Link>
        <p className="text-hint text-muted">
          {languageName} · {formatDuration(voice.durationMs)} · reçue le {formatDate(voice.receivedAt)}
        </p>
      </div>
      <p className="text-hint text-text xl:w-40 xl:shrink-0">
        {counts.format(voice.votesYes)} oui, {counts.format(voice.votesNo)} non
      </p>
      <div className="xl:w-44 xl:shrink-0">
        <VoiceStatusBadge status={voice.status} />
      </div>
    </li>
  );
}

function Filters({
  filters,
  languages,
  missions,
}: {
  filters: VoiceFilters;
  languages: MissionLanguage[];
  missions: Mission[];
}) {
  const active = filters.status || filters.language || filters.mission;
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-56">
        <SelectField
          name="status"
          label="État"
          defaultValue={filters.status}
          options={[{ value: "", label: "Tous les états" }, ...voiceStatusFilters]}
        />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          name="language"
          label="Langue"
          defaultValue={filters.language}
          options={[
            { value: "", label: "Toutes les langues" },
            ...languages.map((item) => ({ value: item.code, label: item.name })),
          ]}
        />
      </div>
      <div className="w-full md:w-64">
        <SelectField
          name="mission"
          label="Mission"
          defaultValue={filters.mission}
          options={[
            { value: "", label: "Toutes les missions" },
            ...missions.map((item) => ({ value: item.id, label: item.title })),
          ]}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {active ? (
          <Link href="/admin/voix" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

function Pager({ filters, total }: { filters: VoiceFilters; total: number }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <nav aria-label="Pages de voix" className="flex flex-wrap items-center gap-3">
      {filters.page > 1 ? (
        <Link href={hrefFor(filters, filters.page - 1)} className={buttonClasses({ variant: "secondary" })}>
          Page précédente
        </Link>
      ) : null}
      <p className="text-hint text-muted">
        Page {filters.page} sur {pages}
      </p>
      {filters.page < pages ? (
        <Link href={hrefFor(filters, filters.page + 1)} className={buttonClasses({ variant: "secondary" })}>
          Page suivante
        </Link>
      ) : null}
    </nav>
  );
}

async function VoiceList({ searchParams }: { searchParams: SearchParams }) {
  const filters = filtersOf(await searchParams);
  const result = await loadVoices(filters);

  if (!result.ok) {
    const { failure } = result;
    let action;
    if (failure === "forbidden") {
      action = <LogoutButton />;
    } else if (failure === "not-ready") {
      action = (
        <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
          Revenir aux statistiques
        </Link>
      );
    } else {
      action = <RetryButton />;
    }
    return (
      <Notice
        tone={failure === "not-ready" ? "info" : "danger"}
        title="Impossible d’afficher les voix pour le moment"
        action={action}
      >
        {failureMessages[failure]}
      </Notice>
    );
  }

  const { voices, total, missions, languages, missionByPrompt } = result.data;
  const filtered = Boolean(filters.status || filters.language || filters.mission);
  const languageNames = new Map(languages.map((language) => [language.code, language.name]));

  if (voices.length === 0 && !filtered && filters.page === 1) {
    return (
      <EmptyState
        title="Aucune voix reçue pour l’instant"
        description="Les voix arrivent ici dès que des contributeurs répondent à une mission depuis leur téléphone. Publiez une mission pour en recevoir."
        actions={
          <Link href="/admin/missions" className={buttonClasses()}>
            Voir les missions
          </Link>
        }
      />
    );
  }

  const unknownMission = Boolean(filters.mission) && !missions.some((item) => item.id === filters.mission);

  const description = [
    filters.status ? `« ${voiceStatusLabels[filters.status as keyof typeof voiceStatusLabels] ?? filters.status} »` : "",
    filters.language ? `en ${languageNames.get(filters.language) ?? filters.language}` : "",
    filters.mission ? `pour la mission « ${missions.find((item) => item.id === filters.mission)?.title ?? "choisie"} »` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      <Filters filters={filters} languages={languages} missions={missions} />
      {voices.length === 0 ? (
        <EmptyState
          title="Aucune voix ne correspond"
          description={
            unknownMission
              ? "Cette mission n’existe pas ou n’a pas de voix. Effacez les filtres pour revoir toutes les voix."
              : filtered
              ? `Aucune voix ${description}. Essayez un autre choix.`
              : "Cette page est vide. Revenez à la première page."
          }
          actions={
            <Link href="/admin/voix" className={buttonClasses({ variant: "secondary" })}>
              {filtered ? "Effacer les filtres" : "Revenir à la première page"}
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-hint text-muted">
            {counts.format(total)} voix
          </p>
          <ul aria-label="Liste des voix" className="flex flex-col">
            {voices.map((voice) => (
              <VoiceRow
                key={voice.id}
                voice={voice}
                mission={voice.promptId ? missionByPrompt.get(voice.promptId) : undefined}
                languageName={languageNames.get(voice.languageCode) ?? voice.languageCode}
              />
            ))}
          </ul>
          <Pager filters={filters} total={total} />
        </>
      )}
    </div>
  );
}

export default function VoicesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Voix"
        description="Les voix reçues des contributeurs : écoutez-les, voyez ce que les autres en ont pensé, et validez ou rejetez celles qui le demandent."
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des voix…</p>}>
        <PermissionGate permission="recordings:read" what="les voix"><VoiceList searchParams={searchParams} /></PermissionGate>
      </Suspense>
    </main>
  );
}
