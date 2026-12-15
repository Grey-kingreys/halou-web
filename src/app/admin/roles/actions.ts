"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";

function refreshRoles() {
  revalidatePath("/admin/roles", "layout");
  revalidatePath("/admin/comptes");
}

function roleFields(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    permissions: formData.getAll("permissions").map(String),
  };
}

function nameProblem(name: string): string | null {
  if (name.length < 2) return "Donnez un nom au rôle (2 lettres au moins).";
  if (name.length > 60) return "Ce nom est trop long (60 caractères au maximum).";
  return null;
}

/** Creates a custom role with the ticked permissions, then opens it. */
export async function createRole(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const { name, description, permissions } = roleFields(formData);
  const problem = nameProblem(name);
  if (problem) return failure("Le nom du rôle est à corriger.", { name: problem });
  const created = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/roles", {
        body: { name, description: description || null, permissions },
      }),
    { 409: "Un rôle porte déjà ce nom. Choisissez un autre nom." },
  );
  if (!created.ok) return failure(created.message);
  refreshRoles();
  redirect(`/admin/roles/${created.data.id}?created=1`);
}

/** Saves the permissions of a role (and its name and description when it is a custom role). */
export async function saveRole(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const custom = formData.get("custom") === "1";
  const { name, description, permissions } = roleFields(formData);
  if (custom) {
    const problem = nameProblem(name);
    if (problem) return failure("Le nom du rôle est à corriger.", { name: problem });
  }
  const saved = await runAdminWrite(
    (api) =>
      api.PATCH("/api/v1/admin/roles/{role_id}", {
        params: { path: { role_id: id } },
        body: custom ? { name, description: description || null, permissions } : { permissions },
      }),
    { 409: "Un rôle porte déjà ce nom. Choisissez un autre nom." },
  );
  if (!saved.ok) return failure(saved.message);
  refreshRoles();
  return success("Le rôle est enregistré. Les personnes qui l’ont le voient dès leur prochaine page.");
}

/** Gives a planned role its default permissions back. */
export async function resetRole(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const reset = await runAdminWrite((api) =>
    api.POST("/api/v1/admin/roles/{role_id}/reset", { params: { path: { role_id: id } } }),
  );
  if (!reset.ok) return failure(reset.message);
  refreshRoles();
  return success("Les permissions d’origine sont rétablies.");
}

/** Deletes a custom role that no account uses any more. */
export async function deleteRole(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const deleted = await runAdminWrite(
    (api) => api.DELETE("/api/v1/admin/roles/{role_id}", { params: { path: { role_id: id } } }),
    { 409: "Des comptes ont encore ce rôle. Donnez-leur un autre rôle depuis la page Comptes, puis réessayez." },
  );
  if (!deleted.ok) return failure(deleted.message);
  refreshRoles();
  redirect("/admin/roles?deleted=1");
}
