"use client";

import { AUDIO_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { MediaFileField } from "../../missions/_components/media-file-field";
import { replaceNameAudio } from "../actions";

type NameAudioFormProps = {
  code: string;
  /** The language already has an audio, which this one replaces. */
  hasAudio: boolean;
};

/** Sends or replaces the audio of the name of a language. */
export function NameAudioForm({ code, hasAudio }: NameAudioFormProps) {
  const { state, pending, onSubmit } = useKeepingForm(replaceNameAudio);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="code" value={code} />
      <MediaFileField
        name="audio"
        kind="audio"
        recordable
        label={hasAudio ? "Nouvel audio du nom" : "Audio du nom de la langue"}
        hint={`${AUDIO_FORMATS_LABEL}, ${MAX_FILE_MB} Mo au maximum. Vous pouvez aussi vous enregistrer.`}
        previewLabel="Écouter l’audio choisi"
      />
      <div>
        <SubmitButton
          label={hasAudio ? "Remplacer l’audio" : "Envoyer l’audio"}
          pendingLabel="Envoi en cours…"
          pending={pending}
        />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
