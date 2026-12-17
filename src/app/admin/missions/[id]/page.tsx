import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { RetryButton } from "@/components/ui/retry-button";
import { AUDIO_FORMATS_LABEL, IMAGE_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import { failureMessages } from "@/lib/api/failures";
import { kindLabels, labelOf, themeLabels } from "@/lib/labels";
import { loadMissionRights, loadMissions } from "@/lib/missions/data";
import { publishBlocker, type Mission, type MissionLanguage } from "@/lib/missions/group";
import { replaceAudio, replaceImage, updateQuota, updateTexts } from "../actions";
import { ActionForm } from "../_components/action-form";
import { MediaFileField } from "../_components/media-file-field";
import { MissionImage } from "../_components/mission-image";
import { MissionStatusBadge } from "../_components/mission-status-badge";
import { PublicationControls } from "../_components/publication-controls";

export const metadata: Metadata = {
  title: "Fiche d’une mission",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ created?: string }>;

const counts = new Intl.NumberFormat("fr-FR");

function BackToMissions() {
  return (
    <Link href="/admin/missions" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux missions
    </Link>
  );
}

function LanguageRow({
  mission,
  language,
  canWrite,
}: {
  mission: Mission;
  language: MissionLanguage;
  canWrite: boolean;
}) {
  const prompt = mission.byLanguage.get(language.code);
  const blocker = prompt ? publishBlocker(prompt) : "la consigne audio manque";
  return (
    <li className="flex flex-col gap-3 border-b border-border py-4 first:pt-0 last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-text">{language.name}</h3>
        <p className="text-hint text-muted">
          {prompt
            ? `${counts.format(prompt.validatedCount)} voix validées sur ${counts.format(prompt.targetRecordings)} souhaitées`
            : "Pas encore de consigne dans cette langue"}
        </p>
      </div>
      {prompt ? (
        <ProgressBar
          value={prompt.validatedCount}
          max={prompt.targetRecordings}
          label={`Voix validées en ${language.name}`}
        />
      ) : null}
      {prompt?.audioUrl ? (
        <audio
          controls
          src={prompt.audioUrl}
          aria-label={`Écouter la consigne en ${language.name}`}
          className="min-h-control w-full max-w-form"
        />
      ) : (
        <p className="font-semibold text-danger">La consigne audio en {language.name} manque.</p>
      )}
      {blocker && prompt?.audioUrl ? (
        <p className="text-hint text-muted">Cette langue ne peut pas être publiée : {blocker}.</p>
      ) : null}
      {canWrite ? (
        <details className="flex flex-col gap-3">
          <summary className="min-h-control cursor-pointer py-3 text-hint font-semibold text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {prompt?.audioUrl ? "Remplacer la consigne audio" : "Ajouter la consigne audio"}
          </summary>
          <div className="pt-3">
            <ActionForm
              action={replaceAudio}
              missionId={mission.id}
              hidden={{ languageCode: language.code }}
              submitLabel="Enregistrer cette consigne"
              pendingLabel="Envoi en cours…"
            >
              <MediaFileField
                name="audio"
                kind="audio"
                recordable
                label={`Nouvelle consigne audio en ${language.name}`}
                hint={`${AUDIO_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum.`}
              />
            </ActionForm>
          </div>
        </details>
      ) : null}
    </li>
  );
}

async function MissionSheet({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ id }, { created }, result, rights] = await Promise.all([
    params,
    searchParams,
    loadMissions(),
    loadMissionRights(),
  ]);

  if (!result.ok) {
    const { failure } = result;
    return (
      <Notice
        tone={failure === "not-ready" ? "info" : "danger"}
        title="Impossible d’afficher cette mission pour le moment"
        action={failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[failure]}
      </Notice>
    );
  }

  const mission = result.data.missions.find((candidate) => candidate.id === id);
  if (!mission) {
    return (
      <Notice tone="info" title="Cette mission n’existe plus" action={<BackToMissions />}>
        Elle a peut-être été supprimée. Revenez à la liste pour retrouver les autres missions.
      </Notice>
    );
  }

  const canUnpublish = mission.prompts.some((prompt) => prompt.status === "Publié");
  const canPublishMore = mission.prompts.some(
    (prompt) => prompt.status !== "Publié" && prompt.status !== "Archivé",
  );

  return (
    <>
      <PageHeader
        title={mission.title}
        description={`${labelOf(themeLabels, mission.theme)} · ${kindLabels[mission.kind]}`}
        actions={<BackToMissions />}
      />
      <div className="flex max-w-content flex-col gap-8">
      {created ? (
        <Notice tone="info" title="La mission est créée en brouillon">
          Les contributeurs ne la voient pas encore. Écoutez les consignes, puis publiez-la quand tout est
          prêt.
        </Notice>
      ) : null}

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-heading font-bold text-text">Publication</h2>
          <MissionStatusBadge status={mission.status} />
        </div>
        {rights.canPublish ? (
          <>
            <p className="max-w-prose text-muted">
              Une mission publiée est proposée aux contributeurs sur leur téléphone, dans chaque langue qui a
              sa consigne audio.
            </p>
            <PublicationControls
              missionId={mission.id}
              canPublish={canPublishMore}
              canUnpublish={canUnpublish}
            />
          </>
        ) : (
          <p className="max-w-prose text-muted">
            Votre rôle permet de consulter cette mission, pas de la publier.
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Mot et phrase en français</h2>
        {rights.canWrite ? (
          <ActionForm
            action={updateTexts}
            missionId={mission.id}
            submitLabel="Enregistrer"
            pendingLabel="Enregistrement…"
          >
            <TextField name="word" label="Mot en français" defaultValue={mission.wordFr ?? ""} maxLength={80} required />
            <TextField
              name="text"
              label="Phrase en français"
              defaultValue={mission.sentenceFr ?? ""}
              maxLength={500}
              required
            />
          </ActionForm>
        ) : (
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-hint text-muted">Mot</dt>
              <dd className="text-text">{mission.wordFr ?? "Non renseigné"}</dd>
            </div>
            <div>
              <dt className="text-hint text-muted">Phrase</dt>
              <dd className="text-text">{mission.sentenceFr ?? "Non renseignée"}</dd>
            </div>
          </dl>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Image</h2>
        <MissionImage src={mission.imageUrl} alt={`Image de la mission « ${mission.title} »`} size="full" />
        {rights.canWrite ? (
          <ActionForm
            action={replaceImage}
            missionId={mission.id}
            submitLabel="Remplacer l’image"
            pendingLabel="Envoi en cours…"
          >
            <MediaFileField
              name="image"
              kind="image"
              label="Nouvelle image"
              hint={`${IMAGE_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum. Elle remplace l’image dans toutes les langues.`}
            />
          </ActionForm>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Voix souhaitées</h2>
        <p className="text-muted">
          {counts.format(mission.validated)} voix validées sur {counts.format(mission.target)} souhaitées, toutes
          langues confondues.
        </p>
        <ProgressBar value={mission.validated} max={mission.target} label="Voix validées, toutes langues" />
        {rights.canWrite ? (
          <ActionForm
            action={updateQuota}
            missionId={mission.id}
            submitLabel="Enregistrer le nombre"
            pendingLabel="Enregistrement…"
          >
            <TextField
              name="quota"
              type="number"
              label="Nombre de voix souhaitées par langue"
              hint="La mission sort du circuit dès que ce nombre est atteint dans une langue."
              defaultValue={mission.quota}
              min={1}
              max={100000}
              required
            />
          </ActionForm>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-heading font-bold text-text">Consigne audio et avancement par langue</h2>
        <ul className="flex flex-col">
          {result.data.languages.map((language) => (
            <LanguageRow key={language.code} mission={mission} language={language} canWrite={rights.canWrite} />
          ))}
        </ul>
      </Card>
      </div>
    </>
  );
}

export default function MissionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <Suspense fallback={<p role="status" className="text-muted">Chargement de la mission…</p>}>
        <MissionSheet params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
