import type { components } from "@/lib/api/schema";

type VoiceStatus = components["schemas"]["RecordingStatus"];

/** State of a voice in the user's words. */
export const voiceStatusLabels: Record<VoiceStatus, string> = {
  en_attente: "En attente d’écoute",
  valide: "Validée",
  rejete: "Rejetée",
  retire: "Retirée",
};

export const voiceStatusFilters: { value: VoiceStatus; label: string }[] = (
  Object.entries(voiceStatusLabels) as [VoiceStatus, string][]
).map(([value, label]) => ({ value, label }));
