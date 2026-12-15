"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {/* Inline text, not a framed Notice: the form already sits in a Card. */}
      {state.error ? (
        <p role="alert" className="flex items-start gap-2 font-semibold text-danger">
          <span aria-hidden="true">⚠</span>
          <span>{state.error}</span>
        </p>
      ) : null}
      <TextField
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        defaultValue={state.email}
      />
      <PasswordField
        name="password"
        label="Mot de passe"
        autoComplete="current-password"
        required
      />
      <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
