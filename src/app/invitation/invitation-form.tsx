"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PasswordField } from "@/components/ui/password-field";
import { PASSWORD_RULE } from "@/config/password";
import { acceptInvitation, type InvitationState } from "./actions";

/** Explains that a link no longer works and sends the person back to the login. */
export function InvalidInvitation() {
  return (
    <Notice
      tone="danger"
      title="Ce lien n’est plus valable"
      action={
        <Link href="/login" className={buttonClasses({ variant: "secondary" })}>
          Aller à la connexion
        </Link>
      }
    >
      Ce lien n’est plus valable. Demandez une nouvelle invitation à un administrateur.
    </Notice>
  );
}

export function InvitationForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<InvitationState, FormData>(acceptInvitation, {});
  if (state.invalid) return <InvalidInvitation />;
  const fields = state.fields ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? (
        <p role="alert" className="flex items-start gap-2 font-semibold text-danger">
          <span aria-hidden="true">⚠</span>
          <span>{state.error}</span>
        </p>
      ) : null}
      <input type="hidden" name="token" value={token} />
      <PasswordField
        name="password"
        label="Choisissez votre mot de passe"
        hint={PASSWORD_RULE}
        autoComplete="new-password"
        required
        error={fields.password}
      />
      <PasswordField
        name="confirmation"
        label="Mot de passe, encore une fois"
        autoComplete="new-password"
        required
        error={fields.confirmation}
      />
      <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
        {pending ? "Enregistrement…" : "Enregistrer et me connecter"}
      </Button>
    </form>
  );
}
