import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { LogoutButton } from "@/components/logout-button";
import { callApi } from "@/lib/api/client";
import { failureMessages } from "@/lib/api/failures";
import type { components } from "@/lib/api/schema";
import { kindLabels, labelOf, themeLabels } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Missions",
};

type Mission = components["schemas"]["PromptOut"];

/** The API caps a page at 100 missions; full browsing comes with the missions management. */
const PAGE_SIZE = 100;

function MissionActions() {
  return (
    <>
      <Link href="/admin/missions/new" className={buttonClasses()}>
        Créer une mission
      </Link>
      <Link href="/admin/missions/import" className={buttonClasses({ variant: "secondary" })}>
        Importer des phrases
      </Link>
    </>
  );
}

function MissionItem({
  mission,
  languageName,
}: {
  mission: Mission;
  languageName: string;
}) {
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-text">
          {mission.textFr ?? mission.textNative ?? kindLabels[mission.kind]}
        </p>
        <p className="text-hint text-muted">
          {languageName} · {kindLabels[mission.kind]} · {labelOf(themeLabels, mission.theme)} ·{" "}
          {mission.status}
        </p>
      </div>
      <p className="text-hint text-text">
        {mission.recordingsCount} voix reçues sur {mission.targetRecordings} visées
      </p>
    </li>
  );
}

async function MissionList() {
  const [result, languages] = await Promise.all([
    callApi((api) =>
      api.GET("/api/v1/admin/prompts", { params: { query: { limit: PAGE_SIZE } } }),
    ),
    callApi((api) => api.GET("/api/v1/admin/languages")),
  ]);
  const languageNames = new Map(
    languages.ok ? languages.data.map((language) => [language.code, language.name]) : [],
  );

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

  if (result.data.items.length === 0) {
    return (
      <EmptyState
        title="Aucune mission"
        description="Aucune mission pour l’instant. Créez la première ou importez une liste de phrases."
        actions={<MissionActions />}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {result.data.total > result.data.items.length ? (
        <p className="text-hint text-muted">
          {result.data.items.length} missions affichées sur {result.data.total}.
        </p>
      ) : null}
      <ul aria-label="Liste des missions" className="flex flex-col">
        {result.data.items.map((mission) => (
          <MissionItem
            key={mission.id}
            mission={mission}
            languageName={languageNames.get(mission.languageCode) ?? mission.languageCode}
          />
        ))}
      </ul>
    </div>
  );
}

export default function MissionsPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Missions"
        description="Les consignes que les contributeurs disent dans leur langue, avec le nombre de voix reçues et visées."
        actions={<MissionActions />}
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des missions…</p>}>
        <MissionList />
      </Suspense>
    </main>
  );
}
