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
import { languageLabels, promptStatusLabels, themeLabels } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Missions",
};

type Mission = components["schemas"]["PromptDto"];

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

function MissionItem({ mission }: { mission: Mission }) {
  const languages = Object.keys(languageLabels) as (keyof typeof languageLabels)[];
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-text">
          {mission.type === "TEXT" && mission.text ? mission.text : "Image à décrire"}
        </p>
        <p className="text-hint text-muted">
          {themeLabels[mission.theme]} · {promptStatusLabels[mission.status]} ·{" "}
          {mission.quotaPerLanguage} voix par langue
        </p>
      </div>
      <ul className="flex flex-wrap gap-4 text-hint text-text" aria-label="Voix reçues par langue">
        {languages.map((language) => {
          const count =
            mission.progress.find((p) => p.language === language)?.count ?? 0;
          return (
            <li key={language}>
              {languageLabels[language]} : {count} sur {mission.quotaPerLanguage}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

async function MissionList() {
  const result = await callApi((api) => api.GET("/api/v1/prompts"));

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

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="Aucune mission"
        description="Aucune mission pour l’instant. Créez la première ou importez une liste de phrases."
        actions={<MissionActions />}
      />
    );
  }

  return (
    <ul aria-label="Liste des missions" className="flex flex-col">
      {result.data.map((mission) => (
        <MissionItem key={mission.id} mission={mission} />
      ))}
    </ul>
  );
}

export default function MissionsPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Missions"
        description="Les phrases et images que les contributeurs disent dans leur langue, avec le nombre de voix visé pour chaque langue."
        actions={<MissionActions />}
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des missions…</p>}>
        <MissionList />
      </Suspense>
    </main>
  );
}
