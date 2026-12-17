import Link from "next/link";
import { Card } from "@/components/ui/card";
import { loadVoices } from "@/lib/voices/data";
import { formatDate, formatDuration } from "@/lib/voices/format";
import { VoiceStatusBadge } from "../voix/_components/voice-status-badge";

const SHOWN = 6;

/** The most recent voices received, with a link to the full list. A failure stays local and quiet. */
export async function LatestVoices() {
  const result = await loadVoices({ language: "", status: "", mission: "", page: 1 });

  let content;
  if (!result.ok) {
    content = (
      <p role="status" className="text-muted">
        Les dernières voix ne s’affichent pas pour le moment. Le reste de la page reste à jour.
      </p>
    );
  } else {
    const { voices, languages, missionByPrompt } = result.data;
    const languageNames = new Map(languages.map((language) => [language.code, language.name]));
    const latest = [...voices]
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
      .slice(0, SHOWN);
    content =
      latest.length === 0 ? (
        <p className="text-muted">Aucune voix reçue pour l’instant.</p>
      ) : (
        <ul aria-label="Dernières voix" className="flex flex-col">
          {latest.map((voice) => {
            const mission = voice.promptId ? missionByPrompt.get(voice.promptId) : undefined;
            return (
              <li
                key={voice.id}
                className="flex flex-col gap-2 border-b border-border py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <Link
                    href={`/admin/voix/${voice.id}`}
                    className="inline-flex min-h-control items-center font-semibold break-words text-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    {mission?.title ?? "Mission supprimée"}
                  </Link>
                  <p className="text-hint text-muted">
                    {languageNames.get(voice.languageCode) ?? voice.languageCode} ·{" "}
                    {formatDuration(voice.durationMs)} · {formatDate(voice.receivedAt)}
                  </p>
                </div>
                <div className="shrink-0">
                  <VoiceStatusBadge status={voice.status} />
                </div>
              </li>
            );
          })}
        </ul>
      );
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-heading font-bold text-text">Dernières voix</h2>
      {content}
      <div>
        <Link
          href="/admin/voix"
          className="inline-flex min-h-control items-center font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Voir toutes les voix
        </Link>
      </div>
    </Card>
  );
}
