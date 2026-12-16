"use client";

import { TextField } from "@/components/ui/field";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { flagVoice } from "../actions";

/** Flags a voice with a short reason, so that it waits for a decision in « Modération ». */
export function FlagForm({ voiceId }: { voiceId: string }) {
  const { state, pending, onSubmit } = useKeepingForm(flagVoice);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="voiceId" value={voiceId} />
      <TextField
        name="reason"
        label="Ce qui ne va pas"
        hint="Exemple : bruit de fond, voix d’une autre personne."
        maxLength={300}
        error={state.fields?.reason}
      />
      <div>
        <SubmitButton label="Signaler cette voix" pendingLabel="Signalement…" pending={pending} variant="secondary" />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
