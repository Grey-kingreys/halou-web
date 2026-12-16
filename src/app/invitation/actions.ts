"use server";

import { redirect } from "next/navigation";
import { PASSWORD_RULE, passwordIsStrong } from "@/config/password";
import { apiMessage } from "@/lib/admin/write";
import { publicApi } from "@/lib/api/client";
import { startSession } from "@/lib/auth/sign-in";
import { homePath } from "@/lib/auth/token";

export type InvitationState = {
  /** Message under the form, when something went wrong. */
  error?: string;
  /** The link is no longer valid: the page replaces the form by an explanation. */
  invalid?: boolean;
  /** Messages shown next to the fields, by field name. */
  fields?: Record<string, string>;
};

/** Sets the first password of an invited account, then signs the person in like the login does. */
export async function acceptInvitation(
  _previous: InvitationState,
  formData: FormData,
): Promise<InvitationState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  const fields: Record<string, string> = {};
  if (!passwordIsStrong(password)) fields.password = `Il faut ${PASSWORD_RULE}`;
  else if (password !== confirmation) fields.confirmation = "Les deux mots de passe ne sont pas identiques.";
  if (Object.keys(fields).length > 0) {
    return { error: "Certaines informations sont à corriger.", fields };
  }

  let role: string | null = null;
  try {
    const result = await publicApi.POST("/api/v1/auth/invitation/accept", { body: { token, password } });
    if (result.response.status === 404) return { invalid: true };
    if (result.response.status === 422) {
      return {
        error: apiMessage(result.error) ?? `Ce mot de passe n’est pas accepté. Il faut ${PASSWORD_RULE}`,
      };
    }
    if (result.response.status === 429) {
      return { error: "Trop d’essais à la suite. Patientez une minute, puis réessayez." };
    }
    if (result.data) role = await startSession(result.data);
  } catch {
    return {
      error: "Connexion impossible pour le moment. Vérifiez votre connexion internet, puis réessayez.",
    };
  }

  if (!role) {
    return { error: "Votre mot de passe est enregistré, mais la connexion n’a pas abouti. Essayez de vous connecter." };
  }
  redirect(homePath(role));
}
