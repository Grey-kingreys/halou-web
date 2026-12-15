"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { changePublication } from "../actions";
import { FormMessage, SubmitButton, useKeepingForm } from "./action-form";

type PublicationControlsProps = {
  missionId: string;
  /** At least one language is published, so the mission can be taken back. */
  canUnpublish: boolean;
  /** At least one language is not published yet, so the mission can be published. */
  canPublish: boolean;
};

/** Publish and unpublish buttons; taking a mission back asks for confirmation first. */
export function PublicationControls({ missionId, canUnpublish, canPublish }: PublicationControlsProps) {
  const publication = useKeepingForm(changePublication);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={publication.onSubmit} className="flex flex-col gap-3">
        <input type="hidden" name="missionId" value={missionId} />
        {confirming && canUnpublish ? (
          <>
            <input type="hidden" name="to" value="unpublish" />
            <Notice tone="danger" title="Dépublier cette mission ?">
              Les contributeurs ne la verront plus sur leur téléphone. Les voix déjà reçues sont gardées, et
              vous pourrez la publier de nouveau.
            </Notice>
            <div className="flex flex-wrap gap-3">
              <SubmitButton
                label="Oui, dépublier"
                pendingLabel="Dépublication…"
                pending={publication.pending}
              />
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Non, la laisser publiée
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-3">
            {canPublish ? (
              <>
                <input type="hidden" name="to" value="publish" />
                <SubmitButton label="Publier" pendingLabel="Publication…" pending={publication.pending} />
              </>
            ) : null}
            {canUnpublish ? (
              <Button variant="secondary" onClick={() => setConfirming(true)}>
                Dépublier
              </Button>
            ) : null}
          </div>
        )}
      </form>
      <FormMessage state={publication.state} />
    </div>
  );
}
