"use client";

import { useRef } from "react";
import { SelectField, TextField } from "@/components/ui/field";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { createAccount } from "../actions";
import { ResendInvitation } from "./resend-invitation";

/** Form to add a back-office account; it empties itself once the account is created. */
export function CreateAccountForm({ roles }: { roles: string[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useKeepingForm(async (previous, data) => {
    const next = await createAccount(previous, data);
    // The account exists in both cases: keeping the typed values would invite a duplicate.
    if (next.status === "success" || next.account) formRef.current?.reset();
    return next;
  });
  const fields = state.fields ?? {};
  return (
    <div className="flex max-w-form flex-col gap-4">
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <TextField name="fullName" label="Nom complet" autoComplete="off" required error={fields.fullName} />
      <TextField
        name="email"
        type="email"
        label="Adresse email"
        hint="La personne reçoit à cette adresse un lien pour choisir son mot de passe."
        autoComplete="off"
        required
        error={fields.email}
      />
      <SelectField
        name="role"
        label="Rôle"
        required
        defaultValue=""
        error={fields.role}
        options={[{ value: "", label: "Choisir un rôle" }, ...roles.map((role) => ({ value: role, label: role }))]}
      />
      <div>
        <SubmitButton label="Créer le compte et envoyer l’invitation" pendingLabel="Création…" pending={pending} />
      </div>
      <FormMessage state={state} />
    </form>
      {state.account ? <ResendInvitation {...state.account} /> : null}
    </div>
  );
}
