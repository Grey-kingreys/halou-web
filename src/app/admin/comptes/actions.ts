"use server";

import { revalidatePath } from "next/cache";
import { PASSWORD_RULE, passwordIsStrong } from "@/config/password";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function refreshAccounts() {
  revalidatePath("/admin/comptes");
  revalidatePath("/admin/roles", "layout");
}

/** Creates a back-office account. The initial password is never shown again. */
export async function createAccount(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "");
  const password = String(formData.get("password") ?? "");

  const fields: Record<string, string> = {};
  if (fullName.length < 2) fields.fullName = "Écrivez le nom de la personne (2 lettres au moins).";
  if (!EMAIL_PATTERN.test(email)) fields.email = "Écrivez une adresse email valide. Exemple : prenom.nom@exemple.org";
  if (!role) fields.role = "Choisissez un rôle.";
  if (!passwordIsStrong(password)) fields.password = `Le mot de passe doit avoir ${PASSWORD_RULE}`;
  if (Object.keys(fields).length > 0) {
    return failure("Certaines informations sont à corriger. Regardez les messages en rouge.", fields);
  }

  const created = await runAdminWrite(
    (api) => api.POST("/api/v1/admin/users", { body: { fullName, email, role, password } }),
    { 409: "Un compte utilise déjà cette adresse email. Utilisez une autre adresse." },
  );
  if (!created.ok) return failure(created.message);
  refreshAccounts();
  return success(
    `Le compte de ${fullName} est créé. Transmettez-lui son mot de passe de départ par un moyen sûr : il ne sera plus affiché.`,
  );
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
