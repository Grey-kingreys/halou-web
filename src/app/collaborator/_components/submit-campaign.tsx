"use client";

import { FormMessage, SubmitButton, useKeepingForm } from "../../admin/missions/_components/action-form";
import { submitCampaign } from "../actions";

/** Sends a draft campaign to the Koumakaan team. */
export function SubmitCampaign({ campaignId }: { campaignId: string }) {
  const { state, pending, onSubmit } = useKeepingForm(submitCampaign);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="campaignId" value={campaignId} />
      <div>
        <SubmitButton label="Envoyer à Koumakaan" pendingLabel="Envoi…" pending={pending} />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
