"use client";

import { useRef } from "react";
import { PASSWORD_RULE } from "@/config/password";
import { PasswordField } from "@/components/ui/password-field";
import { SelectField, TextField } from "@/components/ui/field";
import { FormMessage, SubmitButton, useKeepingForm } from "../../missions/_components/action-form";
import { createAccount } from "../actions";

/** Form to add a back-office account; it empties itself once the account is created. */
export function CreateAccountForm({ roles }: { roles: string[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useKeepingForm(async (previous, data) => {
    const next = await createAccount(previous, data);
    if (next.status === "success") formRef.current?.reset();
    return next;
  });
  const fields = state.fields ?? {};
  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex max-w-form flex-col gap-4" noValidate>
      <TextField name="fullName" label="Nom complet" autoComplete="off" required error={fields.fullName} />
      <TextField
        name="email"
        type="email"
        label="Adresse email"
        hint="Elle sert à se connecter."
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
      <PasswordField
        name="password"
        label="Mot de passe de départ"
        hint={`${PASSWORD_RULE} Il ne sera plus affiché après la création.`}
        autoComplete="new-password"
        required
        error={fields.password}
      />
      <div>
        <SubmitButton label="Créer le compte" pendingLabel="Création…" pending={pending} />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
