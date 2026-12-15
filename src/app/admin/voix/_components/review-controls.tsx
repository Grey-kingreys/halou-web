"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { decideVoice } from "../actions";

type ReviewControlsProps = {
  voiceId: string;
  /** The voice is not validated yet, so it can be validated. */
  canValidate: boolean;
  /** The voice is not rejected yet, so it can be rejected. */
  canReject: boolean;
};

/** Validate and reject buttons; rejecting asks for confirmation first. */
export function ReviewControls({ voiceId, canValidate, canReject }: ReviewControlsProps) {
  const review = useKeepingForm(decideVoice);
  const [confirming, setConfirming] = useState(false);
  const rejecting = confirming && canReject;

  return (
    <form onSubmit={review.onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="voiceId" value={voiceId} />
      <TextField
        name="note"
        label={rejecting ? "Motif du rejet (facultatif)" : "Remarque (facultatif)"}
        hint="Visible par les autres personnes qui contrôlent les voix."
        maxLength={500}
        error={review.state.fields?.note}
      />
      {rejecting ? (
        <>
          <input type="hidden" name="decision" value="rejete" />
          <Notice tone="danger" title="Rejeter cette voix ?">
            Elle ne comptera plus dans les voix validées, même si des personnes ont dit « oui ». Vous pourrez
            encore changer d’avis en la validant.
          </Notice>
          <div className="flex flex-wrap gap-3">
            <SubmitButton label="Oui, rejeter" pendingLabel="Rejet…" pending={review.pending} />
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Non, ne pas rejeter
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-3">
          {canValidate ? (
            <>
              <input type="hidden" name="decision" value="valide" />
              <SubmitButton label="Valider cette voix" pendingLabel="Validation…" pending={review.pending} />
            </>
          ) : null}
          {canReject ? (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Rejeter cette voix
            </Button>
          ) : null}
        </div>
      )}
      <FormMessage state={review.state} />
    </form>
  );
}
