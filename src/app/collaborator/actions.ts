"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { runAdminWrite } from "@/lib/admin/write";
import type { components } from "@/lib/api/schema";
import { isCreatableTheme } from "@/lib/missions/themes";
import { failure, success, type ActionState } from "@/lib/missions/state";

type CampaignCreate = components["schemas"]["CampaignCreate"];

const MAX_TEXT = 150;
const MAX_HOURS = 100_000;
const MAX_BUDGET = 1_000_000_000_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const MESSAGES = {
  403: "Votre compte ne permet pas de gérer des campagnes. Écrivez à l’équipe Koumakaan pour obtenir l’accès.",
  404: "Cette campagne n’existe plus. Rechargez la page.",
};

/** Whole number typed in a field (spaces allowed, "25 000 000"), or null. */
function wholeNumber(raw: string, max: number): number | null {
  const digits = raw.replace(/\s/g, "");
  if (!/^\d+$/.test(digits)) return null;
  const value = Number.parseInt(digits, 10);
  return value <= max ? value : null;
}

/** Reads and checks the campaign fields; field messages say what to fix. */
function readCampaign(formData: FormData): { campaign: Omit<CampaignCreate, "submit"> } | { fields: Record<string, string> } {
  const organization = String(formData.get("organization") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const languageCode = String(formData.get("languageCode") ?? "");
  const theme = String(formData.get("theme") ?? "");
  const targetHours = wholeNumber(String(formData.get("targetHours") ?? ""), MAX_HOURS);
  const budgetGnf = wholeNumber(String(formData.get("budgetGnf") ?? ""), MAX_BUDGET);
  const startsOn = String(formData.get("startsOn") ?? "");
  const endsOn = String(formData.get("endsOn") ?? "");

  const fields: Record<string, string> = {};
  if (organization.length < 2) fields.organization = "Indiquez le nom de votre organisation.";
  if (organization.length > MAX_TEXT) fields.organization = `Ce nom est trop long (${MAX_TEXT} caractères au maximum).`;
  if (title.length < 3) fields.title = "Donnez un nom à la campagne, par exemple « 50 heures de soussou sur la santé ».";
  if (title.length > MAX_TEXT) fields.title = `Ce nom est trop long (${MAX_TEXT} caractères au maximum).`;
  if (!languageCode) fields.languageCode = "Choisissez la langue à collecter.";
  if (!isCreatableTheme(theme)) fields.theme = "Choisissez un thème.";
  if (targetHours === null || targetHours < 1) fields.targetHours = "Indiquez un nombre d’heures, par exemple 50.";
  if (budgetGnf === null) fields.budgetGnf = "Indiquez un montant en francs guinéens, par exemple 25 000 000.";
  if (!DATE.test(startsOn)) fields.startsOn = "Choisissez la date de début.";
  if (!DATE.test(endsOn)) fields.endsOn = "Choisissez la date de fin.";
  else if (DATE.test(startsOn) && endsOn < startsOn) fields.endsOn = "La date de fin doit venir après la date de début.";

  if (Object.keys(fields).length > 0 || targetHours === null || budgetGnf === null || !isCreatableTheme(theme)) {
    return { fields };
  }
  return { campaign: { organization, title, languageCode, theme, targetHours, budgetGnf, startsOn, endsOn } };
}

const FIX_FIELDS = "Certaines informations sont à corriger. Regardez les messages en rouge.";

/** Creates a campaign, sent at once to the Koumakaan team unless the collaborator keeps it as a draft. */
export async function createCampaign(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const read = readCampaign(formData);
  if ("fields" in read) return failure(FIX_FIELDS, read.fields);
  const submit = formData.get("intent") !== "draft";
  const created = await runAdminWrite(
    (api) => api.POST("/api/v1/collaborator/campaigns", { body: { ...read.campaign, submit } }),
    MESSAGES,
  );
  if (!created.ok) return failure(created.message);
  revalidatePath("/collaborator", "layout");
  redirect(`/collaborator?${submit ? "envoyee" : "brouillon"}=1`);
}

/** Sends a draft campaign to the Koumakaan team. */
export async function submitCampaign(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("campaignId") ?? "");
  const sent = await runAdminWrite(
    (api) =>
      api.POST("/api/v1/collaborator/campaigns/{campaign_id}/submit", { params: { path: { campaign_id: id } } }),
    { ...MESSAGES, 409: "Cette campagne a déjà été envoyée. Rechargez la page." },
  );
  if (!sent.ok) return failure(sent.message);
  revalidatePath("/collaborator", "layout");
  return success("Campagne envoyée. L’équipe Koumakaan va la relire avant de la lancer.");
}
