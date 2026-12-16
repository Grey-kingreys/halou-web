"use server";

import { revalidatePath } from "next/cache";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";

const MAX_REASON = 300;

const MESSAGES = {
  403: "Votre rôle ne permet pas de modérer les voix. Demandez à un super-administrateur de vous donner l’accès.",
  404: "Cette voix n’existe plus. Rechargez la page.",
};

function refresh() {
  revalidatePath("/admin/moderation");
  revalidatePath("/admin/voix", "layout");
}

/** Keeps or removes a flagged voice. Removing deletes its audio for good. */
export async function decideFlaggedVoice(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("voiceId") ?? "");
  const decision = formData.get("decision");
  if (decision !== "garder" && decision !== "retirer") return failure("Choisissez de garder ou de retirer la voix.");
  const result = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/moderation/recordings/{recording_id}/resolution", {
        params: { path: { recording_id: id } },
        body: { decision },
      }),
    MESSAGES,
  );
  if (!result.ok) return failure(result.message);
  refresh();
  return success(decision === "garder" ? "La voix est gardée." : "La voix est retirée.");
}

/** Flags a voice so that it appears in the moderation list. */
export async function flagVoice(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("voiceId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 3) {
    const message = "Dites en quelques mots ce qui ne va pas.";
    return failure(message, { reason: message });
  }
  if (reason.length > MAX_REASON) {
    const message = `Ce motif est trop long (${MAX_REASON} caractères au maximum).`;
    return failure(message, { reason: message });
  }
  const result = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/moderation/recordings/{recording_id}/flags", {
        params: { path: { recording_id: id } },
        body: { reason },
      }),
    MESSAGES,
  );
  if (!result.ok) return failure(result.message);
  refresh();
  return success("La voix est signalée. Elle attend une décision dans « Modération ».");
}
