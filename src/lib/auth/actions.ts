"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PASSWORD_RULE, passwordIsStrong } from "@/config/password";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";
import {
  EMAIL_COOKIE,
  NAME_COOKIE,
  REFRESH_COOKIE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
} from "./token";

/**
 * Ends the session. The API has no logout route (the tokens simply
 * expire), so signing out only clears the cookies.
 */
export async function logout(): Promise<void> {
  const store = await cookies();
  for (const name of [TOKEN_COOKIE, REFRESH_COOKIE, EMAIL_COOKIE, ROLE_COOKIE, NAME_COOKIE]) {
    store.delete(name);
  }
  redirect("/login");
}

const WRONG_CURRENT_PASSWORD = "Votre mot de passe actuel n’est pas le bon. Vérifiez-le, puis réessayez.";

/** Changes the password of the signed-in account. Nothing typed is ever shown back. */
export async function changePassword(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  const fields: Record<string, string> = {};
  if (!currentPassword) fields.currentPassword = "Écrivez votre mot de passe actuel.";
  if (!passwordIsStrong(newPassword)) fields.newPassword = `Il faut ${PASSWORD_RULE}`;
  if (!fields.newPassword && newPassword !== confirmation) {
    fields.confirmation = "Les deux mots de passe ne sont pas identiques.";
  }
  if (Object.keys(fields).length > 0) {
    return failure("Certaines informations sont à corriger.", fields);
  }

  const changed = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/auth/change-password", { body: { currentPassword, newPassword } }),
    { 401: WRONG_CURRENT_PASSWORD },
  );
  if (!changed.ok) {
    return changed.message === WRONG_CURRENT_PASSWORD
      ? failure("Le mot de passe n’a pas été changé.", { currentPassword: changed.message })
      : failure(changed.message);
  }
  return success("Votre mot de passe est changé.");
}
