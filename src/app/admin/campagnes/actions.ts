"use server";

import { revalidatePath } from "next/cache";
import { runAdminWrite } from "@/lib/admin/write";
import { failure, success, type ActionState } from "@/lib/missions/state";

const MESSAGES = {
  403: "Votre rôle ne permet pas de gérer les campagnes. Demandez à un super-administrateur de vous donner l’accès.",
  404: "Cette campagne n’existe plus. Rechargez la page.",
  409: "Cette campagne a déjà changé d’état. Rechargez la page.",
};

/** Starts a submitted campaign, or finishes a submitted or running one. */
export async function changeCampaignStatus(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("campaignId") ?? "");
  const status = formData.get("status");
  if (status !== "active" && status !== "terminee") return failure("Choisissez de lancer ou de terminer la campagne.");
  const changed = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/admin/campaigns/{campaign_id}/status", {
        params: { path: { campaign_id: id } },
        body: { status },
      }),
    MESSAGES,
  );
  if (!changed.ok) return failure(changed.message);
  revalidatePath("/admin/campagnes");
  return success(status === "active" ? "La campagne est lancée." : "La campagne est terminée.");
}
