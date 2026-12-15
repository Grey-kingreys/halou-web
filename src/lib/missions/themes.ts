import type { components } from "@/lib/api/schema";
import { themeLabels } from "@/lib/labels";

type CreatableTheme = components["schemas"]["PromptCreate"]["theme"];

/** Themes the API accepts for a new mission, in display order. */
const creatableThemes: CreatableTheme[] = [
  "salutations",
  "famille",
  "sante",
  "agriculture",
  "commerce",
  "nombres",
  "vie_quotidienne",
  "education",
  "meteo",
  "contes",
];

export const themeOptions = creatableThemes.map((value) => ({
  value,
  label: themeLabels[value],
}));

export function isCreatableTheme(value: string): value is CreatableTheme {
  return (creatableThemes as string[]).includes(value);
}
