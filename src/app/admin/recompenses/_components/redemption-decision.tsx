"use client";

import { ConfirmAction } from "@/components/ui/confirm-action";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { decideRedemption } from "../actions";

/** Mark a request as served at once, or refuse it after a confirmation (the points are given back). */
export function RedemptionDecision({ redemptionId, points }: { redemptionId: string; points: number }) {
  const serve = useKeepingForm(decideRedemption);
  return (
    <div className="flex flex-wrap items-start gap-3">
      <form onSubmit={serve.onSubmit} className="flex flex-col gap-3">
        <input type="hidden" name="redemptionId" value={redemptionId} />
        <input type="hidden" name="status" value="servie" />
        <div>
          <SubmitButton label="Marquer servie" pendingLabel="Enregistrement…" pending={serve.pending} />
        </div>
        <FormMessage state={serve.state} />
      </form>
      <ConfirmAction
        action={decideRedemption}
        hidden={{ redemptionId, status: "refusee" }}
        label="Refuser"
        title="Refuser cette demande ?"
        confirmLabel="Oui, refuser"
        pendingLabel="Refus…"
      >
        {`Les ${points} points sont rendus au contributeur. La demande ne pourra plus être servie.`}
      </ConfirmAction>
    </div>
  );
}
