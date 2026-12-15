import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { RetryButton } from "@/components/ui/retry-button";
import { failureMessages } from "@/lib/api/failures";
import { loadAdminLanguage, loadLanguageRights } from "@/lib/languages/data";
import { ActivationControls } from "../_components/activation-controls";
import { LanguageStatusBadge } from "../_components/language-status-badge";
import { NameAudioForm } from "../_components/name-audio-form";

export const metadata: Metadata = {
  title: "Fiche d’une langue",
};

type Params = Promise<{ code: string }>;
type SearchParams = Promise<{ created?: string; audio?: string }>;

function BackToLanguages() {
  return (
    <Link href="/admin/langues" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux langues
    </Link>
  );
}

async function LanguageSheet({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { code } = await params;
  const [{ created, audio }, result, rights] = await Promise.all([
    searchParams,
    loadAdminLanguage(code),
    loadLanguageRights(),
  ]);

  if (!result.ok) {
    if (result.failure === "missing") {
      return (
        <Notice tone="info" title="Cette langue n’existe plus" action={<BackToLanguages />}>
          Revenez à la liste pour retrouver les autres langues.
        </Notice>
      );
    }
    return (
      <Notice
        tone={result.failure === "not-ready" ? "info" : "danger"}
        title="Impossible d’afficher cette langue pour le moment"
        action={result.failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[result.failure]}
      </Notice>
    );
  }

  const { language } = result;
  const hasAudio = Boolean(language.nameAudioUrl);

  return (
    <>
      <PageHeader
        title={language.name}
        description={`${language.nativeName} · code « ${code} »`}
        actions={<BackToLanguages />}
      />
      <div className="flex max-w-content flex-col gap-8">
        {created && audio === "failed" ? (
          <Notice tone="danger" title="La langue est créée, mais son audio n’a pas pu être envoyé">
            Elle reste en brouillon. Envoyez l’audio du nom ci-dessous, puis activez la langue.
          </Notice>
        ) : created ? (
          <Notice tone="info" title="La langue est créée en brouillon">
            Les contributeurs ne la voient pas encore. Écoutez l’audio du nom, puis activez la langue quand
            tout est prêt.
          </Notice>
        ) : null}

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-semibold text-text">Audio du nom</h2>
          {language.nameAudioUrl ? (
            <audio
              controls
              preload="metadata"
              src={language.nameAudioUrl}
              aria-label={`Écouter le nom de la langue ${language.name}`}
              className="w-full max-w-form"
            />
          ) : (
            <p className="font-semibold text-danger">Audio du nom manquant</p>
          )}
          {rights.canManage ? (
            <NameAudioForm code={language.code} hasAudio={hasAudio} />
          ) : hasAudio ? null : (
            <p className="max-w-prose text-muted">Votre rôle permet de consulter les langues, pas d’ajouter cet audio.</p>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-heading font-semibold text-text">Collecte</h2>
            <LanguageStatusBadge active={language.isActive} />
          </div>
          <p className="max-w-prose text-muted">
            Une langue active est proposée aux contributeurs sur leur téléphone. Un brouillon reste
            invisible pour eux.
          </p>
          {!rights.canManage ? (
            <p className="max-w-prose text-muted">
              Votre rôle permet de consulter les langues, pas de les activer ni de les désactiver.
            </p>
          ) : language.isActive || hasAudio ? (
            <ActivationControls
              key={String(language.isActive)}
              code={language.code}
              name={language.name}
              active={language.isActive}
            />
          ) : (
            <p className="max-w-prose font-semibold text-text">
              Ajoutez l’audio du nom de la langue avant de l’activer. Le bouton d’activation apparaît dès que
              l’audio est envoyé.
            </p>
          )}
        </Card>
      </div>
    </>
  );
}

export default function LanguagePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <Suspense fallback={<p role="status" className="text-muted">Chargement de la langue…</p>}>
        <LanguageSheet params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
