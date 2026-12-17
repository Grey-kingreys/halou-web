"use client";

import { ConfirmAction } from "@/components/ui/confirm-action";
import { TextField } from "@/components/ui/field";
import { AUDIO_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { MediaFileField } from "../../missions/_components/media-file-field";
import { deleteVoiceGuide, replaceVoiceGuide } from "../actions";

export type GuideItem = {
  key: string;
  says: string;
  audioUrl: string | null;
  transcript: string | null;
};

function GuideForm({ code, item }: { code: string; item: GuideItem }) {
  const { state, pending, onSubmit } = useKeepingForm(replaceVoiceGuide);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="key" value={item.key} />
      <MediaFileField
        name="audio"
        kind="audio"
        recordable
        label={item.audioUrl ? "Nouvel audio" : "Audio de cette phrase"}
        hint={`${AUDIO_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum. Vous pouvez aussi vous enregistrer.`}
        previewLabel="Écouter l’audio choisi"
      />
      <TextField
        id={`transcript-${item.key}`}
        name="transcript"
        label="Texte dit (facultatif)"
        defaultValue={item.transcript ?? ""}
        hint="Ce que dit la voix, écrit dans la langue."
        maxLength={1000}
      />
      <div>
        <SubmitButton
          label={item.audioUrl ? "Remplacer l’audio" : "Envoyer l’audio"}
          pendingLabel="Envoi en cours…"
          pending={pending}
        />
      </div>
      <FormMessage state={state} />
    </form>
  );
}

/** The sentences the app says aloud in this language: listen, replace or remove each one. */
export function VoiceGuides({ code, items, canManage }: { code: string; items: GuideItem[]; canManage: boolean }) {
  return (
    <ul aria-label="Guides vocaux" className="flex flex-col">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0">
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-text">{item.says}</p>
            {item.audioUrl ? null : <p className="text-hint font-semibold text-danger">Audio manquant</p>}
            {item.transcript ? <p className="text-hint text-muted">« {item.transcript} »</p> : null}
          </div>
          {item.audioUrl ? (
            <audio
              controls
              preload="none"
              src={item.audioUrl}
              aria-label={`Écouter le guide : ${item.says}`}
              className="min-h-control w-full max-w-form"
            />
          ) : null}
          {canManage ? (
            <details>
              <summary className="min-h-control cursor-pointer py-3 text-hint font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {item.audioUrl ? "Remplacer ou supprimer" : "Ajouter l’audio"}
              </summary>
              <div className="mt-4 flex flex-col gap-4">
                <GuideForm code={code} item={item} />
                {item.audioUrl ? (
                  <ConfirmAction
                    action={deleteVoiceGuide}
                    hidden={{ code, key: item.key }}
                    label="Supprimer cet audio"
                    title="Supprimer cet audio ?"
                    confirmLabel="Oui, supprimer"
                    pendingLabel="Suppression…"
                    cancelLabel="Non, le garder"
                    size="sm"
                  >
                    L’application ne dira plus cette phrase à voix haute dans cette langue, jusqu’à ce que vous envoyiez un nouvel audio.
                  </ConfirmAction>
                ) : null}
              </div>
            </details>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
