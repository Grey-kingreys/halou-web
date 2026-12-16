"use server";

import { revalidatePath } from "next/cache";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function refreshAccounts() {
  revalidatePath("/admin/comptes");
  revalidatePath("/admin/roles", "layout");
}

const INVITATION_SENT = (email: string) => `Invitation envoyée à ${email}. Le lien est valable 72 heures.`;
const EMAIL_NOT_SENT =
  "Le compte est créé mais l’email n’est pas parti. Renvoyez l’invitation.";

/** Creates a back-office account without password: the person chooses it from the invitation link. */
export async function createAccount(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "");

  const fields: Record<string, string> = {};
  if (fullName.length < 2) fields.fullName = "Écrivez le nom de la personne (2 lettres au moins).";
  if (!EMAIL_PATTERN.test(email)) fields.email = "Écrivez une adresse email valide. Exemple : prenom.nom@exemple.org";
  if (!role) fields.role = "Choisissez un rôle.";
  if (Object.keys(fields).length > 0) {
    return failure("Certaines informations sont à corriger. Regardez les messages en rouge.", fields);
  }

  const created = await runAdminWrite(
    (api) => api.POST("/api/v1/admin/users", { body: { fullName, email, role } }),
    { 409: "Un compte utilise déjà cette adresse email. Utilisez une autre adresse." },
  );
  if (!created.ok) return failure(created.message);
  refreshAccounts();
  if (!created.data.invitationEmailSent) {
    return failure(EMAIL_NOT_SENT, undefined, { id: created.data.id, email, name: fullName });
  }
  return success(INVITATION_SENT(email));
}

/** Sends a new invitation link (the previous ones stop working). */
export async function resendInvitation(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  const email = String(formData.get("email") ?? "");
  const name = String(formData.get("name") ?? "");

  const sent = await runAdminWrite(
    (api) => api.POST("/api/v1/admin/users/{user_id}/invitation", { params: { path: { user_id: id } } }),
    { 409: "Cette personne a déjà choisi son mot de passe : il n’y a plus d’invitation à renvoyer." },
  );
  if (!sent.ok) return failure(sent.message);
  refreshAccounts();
  if (!sent.data.invitationEmailSent) {
    return failure("L’email n’est pas parti. Réessayez dans un instant, ou vérifiez l’adresse email du compte.", undefined, {
      id,
      email,
      name,
    });
  }
  return success(INVITATION_SENT(email || sent.data.email));
}

/** Changes the role of an account. */
export async function changeAccountRole(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!role) return failure("Choisissez un rôle.");
  const changed = await runAdminWrite((api) =>
    api.PATCH("/api/v1/admin/users/{user_id}", { params: { path: { user_id: id } }, body: { role } }),
  );
  if (!changed.ok) return failure(changed.message);
  refreshAccounts();
  return success("Le rôle est modifié. Il s’applique à la prochaine page ouverte par cette personne.");
}

/** Turns an account on or off (a deactivated person can no longer sign in). */
export async function changeAccountActivation(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  const activate = formData.get("to") === "activate";
  const changed = await runAdminWrite((api) =>
    api.PATCH("/api/v1/admin/users/{user_id}", {
      params: { path: { user_id: id } },
      body: { isActive: activate },
    }),
  );
  if (!changed.ok) return failure(changed.message);
  refreshAccounts();
  return success(activate ? "Le compte est réactivé." : "Le compte est désactivé : cette personne ne peut plus se connecter.");
}
