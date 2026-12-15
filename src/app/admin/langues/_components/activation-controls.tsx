"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { changeActivation } from "../actions";

type ActivationControlsProps = {
  code: string;
  name: string;
  active: boolean;
};

/** Activate or deactivate button; deactivating asks for confirmation first. */
export function ActivationControls({ code, name, active }: ActivationControlsProps) {
  const activation = useKeepingForm(changeActivation);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={activation.onSubmit} className="flex flex-col gap-3">
        <input type="hidden" name="code" value={code} />
        {active ? (
          confirming ? (
            <>
              <input type="hidden" name="to" value="deactivate" />
              <Notice tone="danger" title={`Désactiver la langue ${name} ?`}>
                Elle disparaît de l’application des contributeurs : ils ne pourront plus la choisir. Les
                voix déjà reçues sont gardées, et vous pourrez l’activer de nouveau.
              </Notice>
              <div className="flex flex-wrap gap-3">
                <SubmitButton
                  label="Oui, désactiver"
                  pendingLabel="Désactivation…"
                  pending={activation.pending}
                />
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  Non, la laisser active
                </Button>
              </div>
            </>
          ) : (
            <div>
              <Button variant="secondary" onClick={() => setConfirming(true)}>
                Désactiver la langue
              </Button>
            </div>
          )
        ) : (
          <>
            <input type="hidden" name="to" value="activate" />
            <div>
              <SubmitButton label="Activer la langue" pendingLabel="Activation…" pending={activation.pending} />
            </div>
          </>
        )}
      </form>
      <FormMessage state={activation.state} />
    </div>
  );
}
