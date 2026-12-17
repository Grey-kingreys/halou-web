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
import { may } from "@/lib/auth/permissions";
import { ageRangeLabels, genderLabels, labelOf, regionLabels } from "@/lib/labels";
import { loadVoice, loadVoiceRights } from "@/lib/voices/data";
import { formatDateTime, formatDuration } from "@/lib/voices/format";
import { MissionImage } from "../../missions/_components/mission-image";
import { FlagForm } from "../../moderation/_components/flag-form";
import { ReviewControls } from "../_components/review-controls";
import { TranscriptionForm } from "../_components/transcription-form";
import { VoiceStatusBadge } from "../_components/voice-status-badge";

export const metadata: Metadata = {
  title: "Fiche d’une voix",
};

type Params = Promise<{ id: string }>;

const counts = new Intl.NumberFormat("fr-FR");

function BackToVoices() {
  return (
    <Link href="/admin/voix" className={buttonClasses({ variant: "secondary" })}>
      Revenir aux voix
    </Link>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-hint text-muted">{term}</dt>
      <dd className="text-text">{children}</dd>
    </div>
  );
}

async function VoiceSheet({ params }: { params: Params }) {
  const { id } = await params;
  const [result, rights, canFlag] = await Promise.all([loadVoice(id), loadVoiceRights(), may("moderation:write")]);

  if (!result.ok) {
    if (result.failure === "missing") {
      return (
        <Notice tone="info" title="Cette voix n’existe plus" action={<BackToVoices />}>
          Elle a peut-être été retirée. Revenez à la liste pour retrouver les autres voix.
        </Notice>
      );
    }
    return (
      <Notice
        tone={result.failure === "not-ready" ? "info" : "danger"}
        title="Impossible d’afficher cette voix pour le moment"
        action={result.failure === "forbidden" ? <LogoutButton /> : <RetryButton />}
      >
        {failureMessages[result.failure]}
      </Notice>
    );
  }

  const { voice, mission, languageName } = result;
  const title = mission?.title ?? "Mission supprimée";

  return (
    <>
      <PageHeader
        title={`Voix en ${languageName}`}
        description={`Mission « ${title} », reçue le ${formatDateTime(voice.receivedAt)}.`}
        actions={<BackToVoices />}
      />
      <div className="flex max-w-content flex-col gap-8">
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-heading font-bold text-text">Écouter</h2>
            <VoiceStatusBadge status={voice.status} />
          </div>
          {voice.status === "retire" ? (
            <p className="text-muted">Cet enregistrement a été retiré, il ne peut plus être écouté.</p>
          ) : rights.canListen ? (
            <audio
              controls
              preload="metadata"
              src={`/admin/voix/${voice.id}/audio`}
              aria-label={`Écouter la voix en ${languageName}`}
              className="min-h-control w-full max-w-form"
            />
          ) : (
            <p className="text-muted">Votre rôle ne permet pas d’écouter les voix.</p>
          )}
          <p className="text-hint text-muted">Durée : {formatDuration(voice.durationMs)}.</p>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">La mission</h2>
          {mission ? (
            <>
              <MissionImage src={mission.imageUrl} alt={`Image de la mission « ${mission.title} »`} size="full" />
              <dl className="flex flex-col gap-2">
                <Fact term="Mot">{mission.wordFr ?? "Non renseigné"}</Fact>
                <Fact term="Phrase">{mission.sentenceFr ?? "Non renseignée"}</Fact>
              </dl>
              <div>
                <Link href={`/admin/missions/${mission.id}`} className={buttonClasses({ variant: "secondary" })}>
                  Voir la mission
                </Link>
              </div>
            </>
          ) : (
            <p className="text-muted">Cette voix répond à une mission qui n’existe plus.</p>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">Avis des autres contributeurs</h2>
          <p className="text-text">
            {counts.format(voice.votesYes)} oui et {counts.format(voice.votesNo)} non. Une voix est validée au
            troisième « oui » de trois personnes qui parlent la même langue. La décision d’un linguiste passe
            avant les avis.
          </p>
          {voice.reviewedAt ? (
            <dl className="flex flex-col gap-2">
              <Fact term="Décision d’un linguiste">{formatDateTime(voice.reviewedAt)}</Fact>
              {voice.reviewNote ? <Fact term="Remarque">{voice.reviewNote}</Fact> : null}
            </dl>
          ) : (
            <p className="text-muted">Aucun linguiste n’a encore pris de décision sur cette voix.</p>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">La personne qui parle</h2>
          <p className="text-hint text-muted">Son identité n’est jamais affichée.</p>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Fact term="Âge">{labelOf(ageRangeLabels, voice.speakerAgeRange ?? "inconnu")}</Fact>
            <Fact term="Genre">{labelOf(genderLabels, voice.speakerGender ?? "inconnu")}</Fact>
            <Fact term="Région">{labelOf(regionLabels, voice.speakerRegion ?? "inconnu")}</Fact>
            <Fact term="Façon de parler">{voice.speakerDialect ?? "Non précisée"}</Fact>
          </dl>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">Ce que dit la personne</h2>
          {rights.canReview ? (
            <TranscriptionForm voiceId={voice.id} current={voice.transcription} />
          ) : (
            <p className="text-text">{voice.transcription ?? "Personne n’a encore écrit ce texte."}</p>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-heading font-bold text-text">Décision</h2>
          {rights.canReview ? (
            voice.status === "retire" ? (
              <p className="text-muted">Cette voix a été retirée : elle ne peut plus être validée ni rejetée.</p>
            ) : (
              <ReviewControls
                voiceId={voice.id}
                canValidate={voice.status !== "valide"}
                canReject={voice.status !== "rejete"}
              />
            )
          ) : (
            <p className="max-w-prose text-muted">
              Votre rôle permet d’écouter cette voix, pas de la valider ni de la rejeter.
            </p>
          )}
        </Card>

        {canFlag && voice.status !== "retire" ? (
          <Card className="flex flex-col gap-4">
            <h2 className="text-heading font-bold text-text">Signaler</h2>
            <FlagForm voiceId={voice.id} />
          </Card>
        ) : null}
      </div>
    </>
  );
}

export default function VoicePage({ params }: { params: Params }) {
  return (
    <main className="flex flex-col gap-8 p-page">
      <Suspense fallback={<p role="status" className="text-muted">Chargement de la voix…</p>}>
        <VoiceSheet params={params} />
      </Suspense>
    </main>
  );
}
