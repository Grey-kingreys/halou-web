"use server";

import { revalidatePath } from "next/cache";
import { failure, success, type ActionState } from "@/lib/missions/state";
import { runWrite } from "@/lib/missions/write";

const MAX_NOTE = 500;
const MAX_TRANSCRIPTION = 1000;

const MESSAGES = {
  403: "Votre rôle ne permet pas de contrôler les voix. Demandez à un super-administrateur de vous donner l’accès.",
  404: "Cette voix n’existe plus. Revenez à la liste des voix.",
  409: "Cette voix ne peut plus être modifiée dans son état actuel. Rechargez la page, puis réessayez.",
};

function refreshVoices() {
  revalidatePath("/admin/voix", "layout");
}

/** Decision of a linguist: the voice is validated or rejected, whatever the votes say. */
export async function decideVoice(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("voiceId") ?? "");
  const decision = formData.get("decision");
  const note = String(formData.get("note") ?? "").trim();
  if (decision !== "valide" && decision !== "rejete") return failure("Choisissez de valider ou de rejeter la voix.");
  if (note.length > MAX_NOTE) {
    return failure(`Ce motif est trop long (${MAX_NOTE} caractères au maximum).`, {
      note: `Ce motif est trop long (${MAX_NOTE} caractères au maximum).`,
    });
  }

  const result = await runWrite(
    (api) =>
      api.PATCH("/api/v1/admin/recordings/{recording_id}", {
        params: { path: { recording_id: id } },
        body: { status: decision, reviewNote: note || null },
      }),
    undefined,
    MESSAGES,
  );
  if (!result.ok) return failure(result.message);
  refreshVoices();
  return success(decision === "valide" ? "La voix est validée." : "La voix est rejetée.");
}

/** Writes or corrects what is said in the voice. */
export async function saveTranscription(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("voiceId") ?? "");
  const text = String(formData.get("transcription") ?? "").trim();
  if (!text) {
    const message = "Écrivez ce que dit la personne, mot pour mot.";
    return failure(message, { transcription: message });
  }
  if (text.length > MAX_TRANSCRIPTION) {
    const message = `Ce texte est trop long (${MAX_TRANSCRIPTION} caractères au maximum).`;
    return failure(message, { transcription: message });
  }

  const result = await runWrite(
    (api) =>
      api.PATCH("/api/v1/admin/recordings/{recording_id}", {
        params: { path: { recording_id: id } },
        body: { transcription: text },
      }),
    undefined,
    MESSAGES,
  );
  if (!result.ok) return failure(result.message);
  refreshVoices();
  return success("Le texte est enregistré.");
}
