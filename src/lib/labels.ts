import type { components } from "@/lib/api/schema";

/** French labels for the API enums, shown in the interface. */

type Schemas = components["schemas"];

export const languageLabels: Record<Schemas["Language"], string> = {
  PULAR: "Pular",
  SOUSSOU: "Soussou",
  MALINKE: "Malinké",
};

export const themeLabels: Record<Schemas["Theme"], string> = {
  HEALTH: "Santé",
  MARKET: "Marché",
  TRANSPORT: "Transport",
  AGRICULTURE: "Agriculture",
};

export const promptStatusLabels: Record<Schemas["PromptStatus"], string> = {
  DRAFT: "Brouillon",
  ACTIVE: "En cours",
  COMPLETED: "Terminée",
  ARCHIVED: "Archivée",
};

export const genderLabels: Record<Schemas["Gender"], string> = {
  FEMALE: "Femme",
  MALE: "Homme",
};

export const ageRangeLabels: Record<Schemas["AgeRange"], string> = {
  AGE_18_24: "18 à 24 ans",
  AGE_25_34: "25 à 34 ans",
  AGE_35_49: "35 à 49 ans",
  AGE_50_PLUS: "50 ans et plus",
};
