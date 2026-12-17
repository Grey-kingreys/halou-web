import "server-only";
import { callApi } from "@/lib/api/client";
import type { components, operations } from "@/lib/api/schema";
import type { CampaignSummaryData } from "@/components/campaigns/campaign-summary";
import { themeLabels } from "@/lib/labels";
import { formatDate } from "@/lib/voices/format";

type Schemas = components["schemas"];
export type Campaign = Schemas["CampaignOut"];
export type CampaignStatus = Schemas["CampaignStatus"];
export type Sample = Schemas["SampleOut"];
export type Language = Schemas["LanguageOut"];

/** Number of campaigns shown per page. */
export const CAMPAIGNS_PAGE_SIZE = 10;

/** One page of the campaigns of the signed-in collaborator. */
export function loadOwnCampaigns(page: number) {
  return callApi((api) =>
    api.GET("/api/v1/collaborator/campaigns", {
      params: { query: { offset: (page - 1) * CAMPAIGNS_PAGE_SIZE, limit: CAMPAIGNS_PAGE_SIZE } },
    }),
  );
}

/** One page of every campaign in the given status (administrators). */
export function loadAllCampaigns(status: CampaignStatus, page: number) {
  return callApi((api) =>
    api.GET("/api/v1/admin/campaigns", {
      params: { query: { status, offset: (page - 1) * CAMPAIGNS_PAGE_SIZE, limit: CAMPAIGNS_PAGE_SIZE } },
    }),
  );
}

/** Languages open to collection, in display order. */
export function loadLanguages() {
  return callApi((api) => api.GET("/api/v1/languages"));
}

type SampleQuery = operations["list_samples_api_v1_collaborator_samples_get"]["parameters"]["query"];
export type SampleTheme = NonNullable<SampleQuery["theme"]>;

/** A few validated voices of a language (and theme), without anything about the speaker. */
export function loadSamples(languageCode: string, theme: SampleTheme | null) {
  return callApi((api) =>
    api.GET("/api/v1/collaborator/samples", {
      params: { query: { languageCode, theme } },
    }),
  );
}

export const campaignStatusLabels: Record<CampaignStatus, string> = {
  brouillon: "Brouillon",
  soumise: "En attente de validation",
  active: "En cours",
  terminee: "Terminée",
};

export const campaignStatusTones: Record<CampaignStatus, "neutral" | "warning" | "success"> = {
  brouillon: "neutral",
  soumise: "warning",
  active: "success",
  terminee: "neutral",
};

const gnf = new Intl.NumberFormat("fr-FR");

/** Amount in Guinean francs, for example "25 000 000 GNF". */
export function formatGnf(value: number): string {
  return `${gnf.format(value)} GNF`;
}

/** Name of each language open to collection, by its code; null when the list could not be loaded. */
export function languageNames(languages: Language[] | null): Record<string, string> | null {
  return languages ? Object.fromEntries(languages.map((language) => [language.code, language.name])) : null;
}

/** What the campaign card shows, in words. */
export function campaignSummary(campaign: Campaign, names: Record<string, string> | null): CampaignSummaryData {
  return {
    title: campaign.title,
    organization: campaign.organization,
    // Never the raw code: a language missing from the list is closed to collection, or the list did not load
    languageName: names
      ? (names[campaign.languageCode] ?? "Langue fermée à la collecte")
      : "Langue non affichée pour le moment",
    themeName: themeLabels[campaign.theme] ?? campaign.theme,
    statusLabel: campaignStatusLabels[campaign.status],
    statusTone: campaignStatusTones[campaign.status],
    period: `du ${formatDate(campaign.startsOn)} au ${formatDate(campaign.endsOn)}`,
    targetHours: campaign.targetHours,
    hoursValidated: campaign.hoursValidated,
    hoursRecorded: campaign.hoursRecorded,
    progressPercent: campaign.progressPercent,
    budget: formatGnf(campaign.budgetGnf),
    budgetCommitted: formatGnf(campaign.budgetCommittedGnf),
    daily: campaign.daily.map((day) => ({
      date: day.date,
      recorded: day.hoursRecorded,
      validated: day.hoursValidated,
    })),
  };
}
