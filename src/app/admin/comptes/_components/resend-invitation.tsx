"use client";

import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { resendInvitation } from "../actions";

type ResendInvitationProps = { id: string; email: string; name: string };

/** Button that sends a new invitation to an account whose person has not chosen a password yet. */
export function ResendInvitation({ id, email, name }: ResendInvitationProps) {
  const { state, pending, onSubmit } = useKeepingForm(resendInvitation);
  return (
    <form onSubmit={onSubmit} className="flex flex-col items-start gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="name" value={name} />
      <SubmitButton label="Renvoyer l’invitation" pendingLabel="Envoi…" pending={pending} variant="secondary" />
      <FormMessage state={state} />
    </form>
  );
}
