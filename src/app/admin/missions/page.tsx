import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { RetryButton } from "@/components/ui/retry-button";
import { LogoutButton } from "@/components/logout-button";
import { failureMessages } from "@/lib/api/failures";
import { kindLabels, labelOf, themeLabels } from "@/lib/labels";
import { loadMissionRights, loadMissions } from "@/lib/missions/data";
import {
  audioCoverage,
  missionStatusLabels,
  type Mission,
  type MissionLanguage,
  type MissionStatus,
} from "@/lib/missions/group";
import { MissionImage } from "./_components/mission-image";
import { MissionStatusBadge } from "./_components/mission-status-badge";

export const metadata: Metadata = {
  title: "Missions",
};

type SearchParams = Promise<{ status?: string; language?: string }>;

const counts = new Intl.NumberFormat("fr-FR");

const statusFilters: { value: MissionStatus; label: string }[] = [
  { value: "draft", label: "Brouillon" },
  { value: "published", label: "Publiée" },
  { value: "unpublished", label: "Dépubliée" },
];

function matches(mission: Mission, status: string, language: string): boolean {
  const statusOk =
    !status ||
    mission.status === status ||
    (status === "published" && mission.status === "partial");
  const languageOk = !language || mission.byLanguage.has(language);
  return statusOk && languageOk;
}

function MissionRow({
  mission,
  languages,
}: {
  mission: Mission;
  languages: MissionLanguage[];
}) {
  const { done, missing } = audioCoverage(mission, languages);
  return (
    <li className="flex flex-col gap-4 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center">
      <MissionImage src={mission.imageUrl} alt={`Image de la mission « ${mission.title} »`} size="thumb" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/admin/missions/${mission.id}`}
          className="font-semibold text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {mission.title}
        </Link>
        <p className="text-hint text-muted">
          {labelOf(themeLabels, mission.theme)} · {kindLabels[mission.kind]}
        </p>
        <p className="text-hint text-text">
          {done.length > 0
            ? `Consigne audio : ${done.map((language) => language.name).join(", ")}.`
            : "Aucune consigne audio pour l’instant."}
          {missing.length > 0 && done.length > 0
            ? ` Manque : ${missing.map((language) => language.name).join(", ")}.`
            : null}
        </p>
      </div>
      <div className="flex flex-col gap-2 xl:w-48 xl:shrink-0">
        <p className="text-hint text-text">
          {counts.format(mission.validated)} voix validées sur {counts.format(mission.target)} souhaitées
        </p>
        <ProgressBar
          value={mission.validated}
          max={mission.target}
          label={`Voix validées pour la mission « ${mission.title} »`}
        />
      </div>
      <div className="xl:w-40 xl:shrink-0">
        <MissionStatusBadge status={mission.status} />
      </div>
    </li>
  );
}

function Filters({
  languages,
  status,
  language,
}: {
  languages: MissionLanguage[];
  status: string;
  language: string;
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-4">
      <div className="w-full md:w-56">
        <SelectField
          name="status"
          label="État"
          defaultValue={status}
          options={[{ value: "", label: "Tous les états" }, ...statusFilters]}
        />
      </div>
      <div className="w-full md:w-56">
        <SelectField
          name="language"
          label="Langue"
          defaultValue={language}
          options={[
            { value: "", label: "Toutes les langues" },
            ...languages.map((item) => ({ value: item.code, label: item.name })),
          ]}
        />
      </div>
      <div className="flex gap-3">
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
        {status || language ? (
          <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
            Effacer les filtres
          </Link>
        ) : null}
      </div>
    </form>
  );
}

async function MissionList({ searchParams }: { searchParams: SearchParams }) {
  const [{ status = "", language = "" }, result, rights] = await Promise.all([
    searchParams,
    loadMissions(),
    loadMissionRights(),
  ]);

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
        title="Impossible d’afficher les missions pour le moment"
        action={action}
      >
        {failureMessages[failure]}
      </Notice>
    );
  }

  const { missions, languages } = result.data;

  if (missions.length === 0) {
    return rights.canWrite ? (
      <EmptyState
        title="Aucune mission"
        description="Une mission, c’est une image que les contributeurs décrivent à voix haute, avec la consigne dite dans chaque langue. Créez la première."
        actions={
          <Link href="/admin/missions/new" className={buttonClasses({ size: "lg" })}>
            Créer une mission
          </Link>
        }
      />
    ) : (
      <EmptyState
        title="Aucune mission"
        description="Il n’y a pas encore de mission. Un administrateur ou un linguiste peut en créer."
        actions={
          <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
            Revenir aux statistiques
          </Link>
        }
      />
    );
  }

  const shown = missions.filter((mission) => matches(mission, status, language));

  return (
    <div className="flex flex-col gap-6">
      <Filters languages={languages} status={status} language={language} />
      {shown.length === 0 ? (
        <EmptyState
          title="Aucune mission ne correspond"
          description={`Aucune mission${
            status ? ` « ${missionStatusLabels[status as MissionStatus] ?? status} »` : ""
          }${
            language ? ` en ${languages.find((item) => item.code === language)?.name ?? language}` : ""
          }. Essayez un autre choix.`}
          actions={
            <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
              Effacer les filtres
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-hint text-muted">
            {shown.length} {shown.length > 1 ? "missions" : "mission"}
          </p>
          <ul aria-label="Liste des missions" className="flex flex-col">
            {shown.map((mission) => (
              <MissionRow key={mission.id} mission={mission} languages={languages} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

async function MissionActions() {
  const rights = await loadMissionRights();
  if (!rights.canWrite) return null;
  return (
    <Link href="/admin/missions/new" className={buttonClasses({ size: "lg" })}>
      Créer une mission
    </Link>
  );
}

export default function MissionsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Missions"
        description="Les images que les contributeurs décrivent à voix haute, avec la consigne dite dans chaque langue, le nombre de voix validées et celui qui est souhaité."
        actions={
          <Suspense fallback={null}>
            <MissionActions />
          </Suspense>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des missions…</p>}>
        <PermissionGate permission="prompts:read" what="les missions"><MissionList searchParams={searchParams} /></PermissionGate>
      </Suspense>
    </main>
  );
}
