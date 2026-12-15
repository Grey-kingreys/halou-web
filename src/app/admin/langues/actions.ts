"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { fileProblem, hasFile } from "@/lib/missions/files";
import { failure, success, type ActionState } from "@/lib/missions/state";
import { runWrite } from "@/lib/missions/write";

const MIN_NAME = 2;
const MAX_NAME = 80;
const MAX_ORDER = 1000;
const CODE_PATTERN = /^[a-z]{2,8}$/;

const MESSAGES = {
  403: "Votre rôle ne permet pas de gérer les langues. Demandez à un super-administrateur de vous donner l’accès.",
  404: "Cette langue n’existe plus. Revenez à la liste des langues.",
};

const CREATE_MESSAGES = {
  ...MESSAGES,
  409: "Une langue porte déjà ce code. Choisissez un autre code.",
};

function refreshLanguages() {
  revalidatePath("/admin/langues", "layout");
}

function nameProblem(value: string, subject: string): string | null {
  if (value.length < MIN_NAME) return `Écrivez ${subject}.`;
  if (value.length > MAX_NAME) return `Ce nom est trop long (${MAX_NAME} caractères au maximum).`;
  return null;
}

/** Puts a new language after the existing ones. */
async function nextSortOrder(): Promise<number> {
  const result = await callApi((api) => api.GET("/api/v1/admin/languages"));
  if (!result.ok) return 0;
  const last = Math.max(0, ...result.data.map((language) => language.sortOrder));
  return Math.min(last + 1, MAX_ORDER);
}

async function putNameAudio(code: string, file: File) {
  const form = new FormData();
  form.append("file", file, file.name || "fichier");
  return runWrite(
    (api) =>
      api.PUT("/api/v1/admin/languages/{code}/name-audio", {
        params: { path: { code } },
        body: { file: "" },
        bodySerializer: () => form,
      }),
    "audio",
    MESSAGES,
  );
}

/** Adds a language as a draft, then sends the audio of its name. */
export async function createLanguage(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const nativeName = String(formData.get("nativeName") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim().toLowerCase();
  const audio = formData.get("audio");

  const fields: Record<string, string> = {};
  const nameError = nameProblem(name, "le nom de la langue");
  if (nameError) fields.name = nameError;
  const nativeError = nameProblem(nativeName, "le nom de la langue dans cette langue");
  if (nativeError) fields.nativeName = nativeError;
  if (!CODE_PATTERN.test(code)) {
    fields.code = "Le code compte de 2 à 8 lettres minuscules, sans chiffre ni accent. Exemple : « fuf ».";
  }
  if (!hasFile(audio)) {
    fields.audio = "Ajoutez l’audio du nom de la langue, dit dans cette langue.";
  } else {
    const problem = fileProblem(audio, "audio");
    if (problem) fields.audio = problem;
  }
  if (Object.keys(fields).length > 0 || !hasFile(audio)) {
    return failure("Certaines informations sont à corriger. Regardez les messages en rouge.", fields);
  }

  const sortOrder = await nextSortOrder();
  const created = await runWrite(
    (api) =>
      api.POST("/api/v1/admin/languages", {
        // The color is not sent: the app takes it from its own palette, and the API has a default.
        // The generated type marks it as required only because of that default.
        body: { code, name, nativeName, isActive: false, sortOrder } as components["schemas"]["LanguageCreate"],
      }),
    undefined,
    CREATE_MESSAGES,
  );
  if (!created.ok) return failure(created.message);

  const sent = await putNameAudio(code, audio);
  refreshLanguages();
  // The language exists as a draft: its page lets the user send the audio again.
  redirect(`/admin/langues/${code}?created=1${sent.ok ? "" : "&audio=failed"}`);
}

/** Sends or replaces the audio of the name of a language. */
export async function replaceNameAudio(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const code = String(formData.get("code") ?? "");
  const audio = formData.get("audio");
  if (!hasFile(audio)) return failure("Choisissez d’abord un fichier son ou enregistrez-vous.");
  const problem = fileProblem(audio, "audio");
  if (problem) return failure(problem);

  const sent = await putNameAudio(code, audio);
  if (!sent.ok) return failure(sent.message);
  refreshLanguages();
  return success("L’audio du nom a été enregistré.");
}

/** Opens a language to the contributors, or closes it. */
export async function changeActivation(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const code = String(formData.get("code") ?? "");
  const activate = formData.get("to") === "activate";

  const changed = await runWrite(
    (api) =>
      api.PATCH("/api/v1/admin/languages/{code}", {
        params: { path: { code } },
        body: { isActive: activate },
      }),
    undefined,
    MESSAGES,
  );
  if (!changed.ok) return failure(changed.message);
  refreshLanguages();
  return success(
    activate
      ? "La langue est active. Les contributeurs la voient sur leur téléphone."
      : "La langue est désactivée. Les contributeurs ne la voient plus.",
  );
}
