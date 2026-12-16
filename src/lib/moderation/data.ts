import "server-only";
import { callApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];
export type FlaggedVoice = Schemas["FlaggedRecordingOut"];
export type SuspiciousContributor = Schemas["SuspiciousContributorOut"];
export type ValidatorPair = Schemas["ValidatorPairOut"];
export type FlagStatus = Schemas["FlagStatus"];

/** Number of flagged voices shown per page. */
export const FLAGGED_PAGE_SIZE = 10;

/** One page of flagged voices, still to decide ("ouvert") or already decided ("traite"). */
export function loadFlaggedVoices(status: FlagStatus, page: number) {
  return callApi((api) =>
    api.GET("/api/v1/admin/moderation/recordings", {
      params: { query: { status, offset: (page - 1) * FLAGGED_PAGE_SIZE, limit: FLAGGED_PAGE_SIZE } },
    }),
  );
}

export function loadSuspiciousContributors() {
  return callApi((api) => api.GET("/api/v1/admin/moderation/contributors"));
}

export function loadValidatorPairs() {
  return callApi((api) => api.GET("/api/v1/admin/moderation/validator-pairs"));
}

/** Short, stable name of an anonymous contributor: « Contributeur 3F2A9C ». */
export function contributorName(id: string): string {
  return `Contributeur ${id.replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

export const flagReasonLabels: Record<Schemas["FlagReason"], string> = {
  avis_partages: "Avis partagés",
  signalement: "Signalée",
};

export const suspicionLabels: Record<Schemas["SuspicionReason"], string> = {
  volume_journalier: "Trop de voix en un jour",
  taux_de_rejet: "Beaucoup de voix rejetées",
  durees_identiques: "Voix de même durée à la suite",
};
