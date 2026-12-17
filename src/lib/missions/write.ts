import "server-only";
import { redirect } from "next/navigation";
import { env } from "@/config/env";
import { authedApi, type ApiClient } from "@/lib/api/client";
import { AUDIO_FORMATS_LABEL, IMAGE_FORMATS_LABEL, MAX_FILE_MB } from "@/config/media";
import type { MediaKind } from "./files";
import type { Prompt } from "./group";

export type WriteOutcome<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

const NETWORK_MESSAGE = "Connexion impossible. Vérifiez votre connexion internet, puis réessayez.";

function messageForStatus(status: number): string {
  switch (status) {
    case 403:
      return "Votre rôle ne permet pas cette action. Demandez à un super-administrateur de vous donner l’accès.";
    case 404:
      return "Cette mission n’existe plus. Revenez à la liste des missions.";
    case 409:
      return "Cette action n’est pas possible dans l’état actuel de la mission. Rechargez la page, puis réessayez.";
    case 422:
      return "Une information n’est pas valide. Vérifiez les champs, puis réessayez.";
    case 429:
      return "Trop d’actions à la suite. Patientez un instant, puis réessayez.";
    default:
      return "Un problème est survenu de notre côté. Réessayez dans un instant.";
  }
}

function messageForFile(status: number, kind: MediaKind): string {
  if (status === 413) {
    return `Ce fichier est trop lourd. Choisissez un fichier de ${MAX_FILE_MB} Mo au maximum.`;
  }
  if (status === 422) {
    return kind === "image"
      ? `Ce fichier n’est pas une image acceptée. Choisissez une image ${IMAGE_FORMATS_LABEL}.`
      : `Ce fichier n’est pas un son accepté. Choisissez un fichier ${AUDIO_FORMATS_LABEL}.`;
  }
  return messageForStatus(status);
}

/** Message for a refused publication, from the list of missing fields sent by the API. */
function messageForMissing(missing: string[]): string | null {
  const word = missing.includes("wordFr");
  const sentence = missing.includes("sentenceFr") || missing.includes("textFr");
  if (word && sentence) return "Ajoutez le mot et la phrase en français avant de publier.";
  if (word) return "Ajoutez le mot en français avant de publier.";
  if (sentence) return "Ajoutez la phrase en français avant de publier.";
  if (missing.includes("nameAudio")) return "Ajoutez l’audio du nom de la langue avant de l’activer.";
  if (missing.includes("imageUrl")) return "Ajoutez l’image avant de publier.";
  return null;
}

function missingOf(error: unknown): string[] {
  const missing = (error as { error?: { details?: { missing?: unknown } } } | undefined)?.error?.details
    ?.missing;
  return Array.isArray(missing) ? missing.map(String) : [];
}

type Call<T> = (api: ApiClient) => Promise<{ data?: T; error?: unknown; response: Response }>;

/**
 * Runs a change on the API and turns every failure into a message for the
 * user. A 401 sends the user back to the login page.
 */
export async function runWrite<T>(
  run: Call<T>,
  kind?: MediaKind,
  /** Messages that replace the default ones for given statuses (other pages than missions). */
  overrides: Partial<Record<number, string>> = {},
): Promise<WriteOutcome<T>> {
  const api = await authedApi();
  let outcome: { data?: T; error?: unknown; response: Response };
  try {
    outcome = await run(api);
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
  const { data, error, response } = outcome;
  if (response.status === 401) redirect("/login?expired=1");
  if (!response.ok) {
    const missing = response.status === 422 ? messageForMissing(missingOf(error)) : null;
    if (missing) return { ok: false, message: missing };
    const override = overrides[response.status];
    if (override) return { ok: false, message: override };
    return { ok: false, message: kind ? messageForFile(response.status, kind) : messageForStatus(response.status) };
  }
  return { ok: true, data: data as T };
}

function fileForm(file: File): FormData {
  const form = new FormData();
  form.append("file", file, file.name || "fichier");
  return form;
}

export function sendImage(promptId: string, file: File) {
  return runWrite<Prompt>(
    (api) =>
      api.PUT("/api/v1/admin/prompts/{prompt_id}/image", {
        params: { path: { prompt_id: promptId } },
        body: { file: "" },
        bodySerializer: () => fileForm(file),
      }),
    "image",
  );
}

/** Gives an instruction the picture another one already has (address given by the API). */
export async function copyImage(promptId: string, imageUrl: string): Promise<WriteOutcome<Prompt>> {
  let file: File;
  try {
    const response = await fetch(new URL(imageUrl, env.API_BASE_URL));
    if (!response.ok) return { ok: false, message: messageForStatus(500) };
    const picture = await response.blob();
    file = new File([picture], "image", { type: picture.type });
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
  return sendImage(promptId, file);
}
