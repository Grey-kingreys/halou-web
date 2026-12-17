"use client";

import { ConfirmAction } from "@/components/ui/confirm-action";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { changeCampaignStatus } from "../actions";

/**
 * A submitted campaign can be started at once, or turned down after a confirmation.
 * A running campaign can be finished after a confirmation.
 */
export function StatusControls({ campaignId, status }: { campaignId: string; status: "soumise" | "active" }) {
  const start = useKeepingForm(changeCampaignStatus);
  return (
    <div className="flex flex-wrap items-start gap-3">
      {status === "soumise" ? (
        <form onSubmit={start.onSubmit} className="flex flex-col gap-3">
          <input type="hidden" name="campaignId" value={campaignId} />
          <input type="hidden" name="status" value="active" />
          <div>
            <SubmitButton label="Lancer la campagne" pendingLabel="Lancement…" pending={start.pending} />
          </div>
          <FormMessage state={start.state} />
        </form>
      ) : null}
      <ConfirmAction
        action={changeCampaignStatus}
        hidden={{ campaignId, status: "terminee" }}
        label={status === "soumise" ? "Refuser" : "Terminer la campagne"}
        title={status === "soumise" ? "Refuser cette campagne ?" : "Terminer cette campagne ?"}
        confirmLabel={status === "soumise" ? "Oui, refuser" : "Oui, terminer"}
        pendingLabel="Enregistrement…"
      >
        {status === "soumise"
          ? "La campagne sera marquée terminée sans avoir été lancée. Le collaborateur la verra comme terminée."
          : "La collecte de cette campagne s’arrête. Les voix déjà reçues restent comptées."}
      </ConfirmAction>
    </div>
  );
}
