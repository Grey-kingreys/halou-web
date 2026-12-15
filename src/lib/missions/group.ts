import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];
export type Prompt = Schemas["PromptOut"];
export type PromptStatus = Schemas["ContentStatus"];

/** A language the platform collects voices in, in display order. */
export type MissionLanguage = { code: string; name: string };

/**
 * Overall state of a mission. "partial" means some languages are published
 * and others are not.
 */
export type MissionStatus = "draft" | "published" | "unpublished" | "archived" | "partial";

export const missionStatusLabels: Record<MissionStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  unpublished: "Dépubliée",
  archived: "Archivée",
  partial: "En partie publiée",
};

const statusOfPrompt: Record<PromptStatus, Exclude<MissionStatus, "partial">> = {
  Brouillon: "draft",
  Publié: "published",
  Dépublié: "unpublished",
  Archivé: "archived",
};

/**
 * A mission as the administrators see it: one picture and one spoken
 * instruction per language. The API stores one instruction per language,
 * so the instructions that share the same kind, theme and French text are
 * shown together as one mission.
 */
export type Mission = {
  /** Id of the first instruction, used in the address of the mission page. */
  id: string;
  title: string;
  /** French word hidden behind the picture. */
  wordFr: string | null;
  /** French sentence that describes the picture. */
  sentenceFr: string | null;
  kind: Prompt["kind"];
  theme: string;
  imageUrl: string | null;
  /** Number of voices wanted in each language. */
  quota: number;
  status: MissionStatus;
  prompts: Prompt[];
  /** Instruction of each language, by language code. */
  byLanguage: Map<string, Prompt>;
  /** Validated voices, the count compared to the quota. */
  validated: number;
  target: number;
};

function groupKey(prompt: Prompt): string {
  if (!prompt.textFr) return `single|${prompt.id}`;
  return `${prompt.kind}|${prompt.theme}|${prompt.textFr.trim().toLowerCase()}`;
}

function overallStatus(prompts: Prompt[]): MissionStatus {
  const statuses = new Set(prompts.map((prompt) => statusOfPrompt[prompt.status]));
  if (statuses.size === 1) return [...statuses][0];
  if (statuses.has("published")) return "partial";
  if (statuses.has("draft")) return "draft";
  return "unpublished";
}

/** Groups the instructions of the API into missions, in the order of the API. */
export function groupMissions(prompts: Prompt[], languages: MissionLanguage[]): Mission[] {
  const order = new Map(languages.map((language, index) => [language.code, index]));
  const groups = new Map<string, Prompt[]>();
  for (const prompt of prompts) {
    const key = groupKey(prompt);
    groups.set(key, [...(groups.get(key) ?? []), prompt]);
  }
  return [...groups.values()].map((members) => {
    const sorted = [...members].sort(
      (a, b) => (order.get(a.languageCode) ?? 99) - (order.get(b.languageCode) ?? 99),
    );
    const first = sorted[0];
    return {
      id: first.id,
      title: first.wordFr ?? first.textFr ?? first.textNative ?? "Mission sans titre",
      wordFr: first.wordFr ?? null,
      sentenceFr: first.sentenceFr ?? first.textFr ?? null,
      kind: first.kind,
      theme: first.theme,
      imageUrl: sorted.find((prompt) => prompt.imageUrl)?.imageUrl ?? null,
      quota: first.targetRecordings,
      status: overallStatus(sorted),
      prompts: sorted,
      byLanguage: new Map(sorted.map((prompt) => [prompt.languageCode, prompt])),
      validated: sorted.reduce((sum, prompt) => sum + prompt.validatedCount, 0),
      target: sorted.reduce((sum, prompt) => sum + prompt.targetRecordings, 0),
    };
  });
}

/** Languages that have their spoken instruction, and those that still miss it. */
export function audioCoverage(mission: Mission, languages: MissionLanguage[]) {
  const done: MissionLanguage[] = [];
  const missing: MissionLanguage[] = [];
  for (const language of languages) {
    (mission.byLanguage.get(language.code)?.audioUrl ? done : missing).push(language);
  }
  return { done, missing };
}

/** Why an instruction cannot be published yet, in the user's words, or null. */
export function publishBlocker(prompt: Prompt, { texts = true } = {}): string | null {
  if (!prompt.audioUrl) return "la consigne audio manque";
  if (prompt.kind === "decrire_image" && !prompt.imageUrl) return "l’image manque";
  if (texts && prompt.kind === "decrire_image") {
    if (!prompt.wordFr && !prompt.sentenceFr) return "le mot et la phrase en français manquent";
    if (!prompt.wordFr) return "le mot en français manque";
    if (!prompt.sentenceFr) return "la phrase en français manque";
  }
  return null;
}
