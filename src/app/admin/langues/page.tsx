import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PermissionGate } from "@/components/admin/permission-gate";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { failureMessages } from "@/lib/api/failures";
import { loadAdminLanguages, loadLanguageRights, type AdminLanguage } from "@/lib/languages/data";
import { LanguageStatusBadge } from "./_components/language-status-badge";

export const metadata: Metadata = {
  title: "Langues",
};

function LanguageRow({ language }: { language: AdminLanguage }) {
  return (
    <li className="flex flex-col gap-4 border-b border-border py-4 last:border-b-0 xl:flex-row xl:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/admin/langues/${language.code}`}
          className="inline-flex min-h-control items-center font-semibold text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {language.name}
        </Link>
        <p className="text-hint text-muted">
          {language.nativeName} · code « {language.code} »
        </p>
      </div>
      <div className="xl:w-72 xl:shrink-0">
        {language.nameAudioUrl ? (
          <audio
            controls
            preload="none"
            src={language.nameAudioUrl}
            aria-label={`Écouter le nom de la langue ${language.name}`}
            className="min-h-control w-full"
          />
        ) : (
          <p className="font-semibold text-danger">Audio du nom manquant</p>
        )}
      </div>
      <div className="xl:w-32 xl:shrink-0">
        <LanguageStatusBadge active={language.isActive} />
      </div>
    </li>
  );
}

async function LanguageList() {
  const [result, rights] = await Promise.all([loadAdminLanguages(), loadLanguageRights()]);

  if (!result.ok) {
    const { failure } = result;
    return (
      <Notice
        tone={failure === "not-ready" ? "info" : "danger"}
        title="Impossible d’afficher les langues pour le moment"
        action={failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[failure]}
      </Notice>
    );
  }

  const { languages } = result;
  if (languages.length === 0) {
    return rights.canManage ? (
      <EmptyState
        title="Aucune langue"
        description="Une langue est ouverte à la collecte quand elle a l’audio de son nom. Ajoutez la première."
        actions={
          <Link href="/admin/langues/new" className={buttonClasses({ size: "lg" })}>
            Ajouter une langue
          </Link>
        }
      />
    ) : (
      <EmptyState
        title="Aucune langue"
        description="Il n’y a pas encore de langue. Un administrateur peut en ajouter."
        actions={
          <Link href="/admin" className={buttonClasses({ variant: "secondary" })}>
            Revenir aux statistiques
          </Link>
        }
      />
    );
  }

  const missing = languages.filter((language) => !language.nameAudioUrl).length;
  return (
    <div className="flex flex-col gap-6">
      {missing > 0 ? (
        <Notice tone="danger" title={missing > 1 ? `${missing} langues sans audio du nom` : "1 langue sans audio du nom"}>
          Une langue ne peut être activée qu’avec l’audio de son nom. Ouvrez sa fiche pour l’ajouter.
        </Notice>
      ) : null}
      <p className="text-hint text-muted">
        {languages.length} {languages.length > 1 ? "langues" : "langue"}
      </p>
      <ul aria-label="Liste des langues" className="flex flex-col">
        {languages.map((language) => (
          <LanguageRow key={language.code} language={language} />
        ))}
      </ul>
    </div>
  );
}

async function LanguageActions() {
  const rights = await loadLanguageRights();
  if (!rights.canManage) return null;
  return (
    <Link href="/admin/langues/new" className={buttonClasses({ size: "lg" })}>
      Ajouter une langue
    </Link>
  );
}

export default function LanguagesPage() {
  return (
    <main className="flex flex-col gap-8 p-page">
      <PageHeader
        title="Langues"
        description="Les langues de la collecte. Chaque langue a l’audio de son nom, dit dans cette langue : les contributeurs l’entendent pour la reconnaître."
        actions={
          <Suspense fallback={null}>
            <LanguageActions />
          </Suspense>
        }
      />
      <Suspense fallback={<p role="status" className="text-muted">Chargement des langues…</p>}>
        <PermissionGate permission="dashboard:read" what="les langues"><LanguageList /></PermissionGate>
      </Suspense>
    </main>
  );
}
