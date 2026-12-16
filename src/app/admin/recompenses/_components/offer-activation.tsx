"use client";

import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { changeOfferActivation } from "../actions";

/** Shows an offer to the contributors, or hides it. Hiding keeps the requests already made. */
export function OfferActivation({ offerId, active }: { offerId: string; active: boolean }) {
  const { state, pending, onSubmit } = useKeepingForm(changeOfferActivation);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="offerId" value={offerId} />
      <input type="hidden" name="to" value={active ? "deactivate" : "activate"} />
      <div>
        <SubmitButton
          label={active ? "Cacher l’offre" : "Rendre l’offre visible"}
          pendingLabel="Enregistrement…"
          pending={pending}
          variant={active ? "secondary" : "primary"}
        />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
