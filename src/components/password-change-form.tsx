"use client";

import { useRef } from "react";
import { PASSWORD_RULE } from "@/config/password";
import { PasswordField } from "@/components/ui/password-field";
import { FormMessage, SubmitButton, useKeepingForm } from "@/app/admin/missions/_components/action-form";
import { changePassword } from "@/lib/auth/actions";

/** Three password fields in the user menu; they empty themselves once the password is changed. */
export function PasswordChangeForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useKeepingForm(async (previous, data) => {
    const next = await changePassword(previous, data);
    if (next.status === "success") formRef.current?.reset();
    return next;
  });
  const fields = state.fields ?? {};
  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
      <PasswordField
        name="currentPassword"
        label="Mot de passe actuel"
        autoComplete="current-password"
        error={fields.currentPassword}
      />
      <PasswordField
        name="newPassword"
        label="Nouveau mot de passe"
        hint={PASSWORD_RULE}
        autoComplete="new-password"
        error={fields.newPassword}
      />
      <PasswordField
        name="confirmation"
        label="Nouveau mot de passe, encore une fois"
        autoComplete="new-password"
        error={fields.confirmation}
      />
      <div>
        <SubmitButton label="Enregistrer" pendingLabel="Enregistrement…" pending={pending} />
      </div>
      <FormMessage state={state} />
    </form>
  );
}
