"use client";

import { TextField } from "@/components/ui/field";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { saveTranscription } from "../actions";

/** Field to write or correct what the person says in the voice. */
export function TranscriptionForm({ voiceId, current }: { voiceId: string; current: string | null }) {
  const form = useKeepingForm(saveTranscription);
  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="voiceId" value={voiceId} />
      <TextField
        name="transcription"
        label="Ce que dit la personne"
        hint="Écrivez les mots comme ils sont dits, dans la langue de la voix."
        defaultValue={current ?? ""}
        maxLength={1000}
        error={form.state.fields?.transcription}
        required
      />
      <div>
        <SubmitButton
          label={current ? "Corriger le texte" : "Enregistrer le texte"}
          pendingLabel="Enregistrement…"
          pending={form.pending}
        />
      </div>
      <FormMessage state={form.state} />
    </form>
  );
}
