"use client";

import { ConfirmAction } from "@/components/ui/confirm-action";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { decideFlaggedVoice } from "../actions";

/** Keep a flagged voice at once, or remove it after a confirmation. */
export function DecisionControls({ voiceId }: { voiceId: string }) {
  const keep = useKeepingForm(decideFlaggedVoice);
  return (
    <div className="flex flex-wrap items-start gap-3">
      <form onSubmit={keep.onSubmit} className="flex flex-col gap-3">
        <input type="hidden" name="voiceId" value={voiceId} />
        <input type="hidden" name="decision" value="garder" />
        <div>
          <SubmitButton label="Garder" pendingLabel="Enregistrement…" pending={keep.pending} variant="secondary" />
        </div>
        <FormMessage state={keep.state} />
      </form>
      <ConfirmAction
        action={decideFlaggedVoice}
        hidden={{ voiceId, decision: "retirer" }}
        label="Retirer"
        title="Retirer cette voix ?"
        confirmLabel="Oui, retirer"
        pendingLabel="Retrait…"
      >
        Son enregistrement sera supprimé pour de bon et elle ne sera jamais exportée.
      </ConfirmAction>
    </div>
  );
}
