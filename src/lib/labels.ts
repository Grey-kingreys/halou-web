import type { components } from "@/lib/api/schema";

/**
 * French labels for the API enums, shown in the interface. Languages and
 * publication statuses already come in French from the API. A value
 * missing from a table is shown as received, never hidden.
 */

type Schemas = components["schemas"];

export const themeLabels: Record<string, string> = {
  salutations: "Salutations",
  famille: "Famille",
  sante: "Santé",
  agriculture: "Agriculture",
  commerce: "Commerce",
  nombres: "Nombres",
  vie_quotidienne: "Vie quotidienne",
  education: "Éducation",
  meteo: "Météo",
  contes: "Contes",
  // Themes used by the demo data, outside the contract's list.
  market: "Marché",
  farm: "Agriculture",
  health: "Santé",
  home: "Maison",
  transport: "Transport",
  visage: "Visage",
  chaise: "Chaise",
  riz: "Riz",
};

export const kindLabels: Record<Schemas["PromptKind"], string> = {
  ecouter_repeter: "Écouter et répéter",
  decrire_image: "Décrire une image",
  repondre_question: "Répondre à une question",
  parole_libre: "Parole libre",
};

export const genderLabels: Record<string, string> = {
  femme: "Femme",
  homme: "Homme",
  non_precise: "Non précisé",
  inconnu: "Non précisé",
};

export const ageRangeLabels: Record<string, string> = {
  "18_24": "18 à 24 ans",
  "25_34": "25 à 34 ans",
  "35_49": "35 à 49 ans",
  "50_64": "50 à 64 ans",
  "65_plus": "65 ans et plus",
  inconnu: "Non précisé",
};

export const regionLabels: Record<string, string> = {
  conakry: "Conakry",
  basse_guinee: "Basse-Guinée",
  moyenne_guinee: "Moyenne-Guinée",
  haute_guinee: "Haute-Guinée",
  guinee_forestiere: "Guinée forestière",
  diaspora: "Diaspora",
  inconnu: "Non précisée",
};

export const modeLabels: Record<string, string> = {
  simple: "Sans compte",
  challenger: "Challenger",
  inconnu: "Non précisé",
};

export function labelOf(labels: Record<string, string>, key: string): string {
  return labels[key] ?? key;
}
