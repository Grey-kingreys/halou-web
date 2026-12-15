import "server-only";
import { callApi, type ApiFailure } from "@/lib/api/client";
import { groupMissions, type Mission, type MissionLanguage, type Prompt } from "./group";

/** The API returns at most 100 instructions per page. */
const PAGE_SIZE = 100;
/** Safety stop: 2 000 instructions are far beyond what is expected. */
const MAX_PAGES = 20;

export type MissionsData = {
  missions: Mission[];
  languages: MissionLanguage[];
};

export type MissionsResult =
  | { ok: true; data: MissionsData }
  | { ok: false; failure: ApiFailure };

/** What the signed-in account may do with missions. */
export type MissionRights = {
  canWrite: boolean;
  canPublish: boolean;
};

async function fetchAllPrompts() {
  const prompts: Prompt[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await callApi((api) =>
      api.GET("/api/v1/admin/prompts", {
        params: { query: { limit: PAGE_SIZE, offset: page * PAGE_SIZE } },
      }),
    );
    if (!result.ok) return result;
    prompts.push(...result.data.items);
    if (prompts.length >= result.data.total || result.data.items.length === 0) break;
  }
  return { ok: true as const, data: prompts };
}

/** Languages open to collection, in display order. */
export async function loadLanguages() {
  const languages = await callApi((api) => api.GET("/api/v1/admin/languages"));
  if (!languages.ok) return languages;
  return {
    ok: true as const,
    data: [...languages.data]
      .filter((language) => language.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((language): MissionLanguage => ({ code: language.code, name: language.name })),
  };
}

/** All missions with the languages of the platform. */
export async function loadMissions(): Promise<MissionsResult> {
  const [prompts, languages] = await Promise.all([fetchAllPrompts(), loadLanguages()]);
  if (!prompts.ok) return prompts;
  if (!languages.ok) return languages;
  return {
    ok: true,
    data: { missions: groupMissions(prompts.data, languages.data), languages: languages.data },
  };
}

/** Rights of the signed-in account on missions. Without answer, read only. */
export async function loadMissionRights(): Promise<MissionRights> {
  const result = await callApi((api) => api.GET("/api/v1/auth/me"));
  if (!result.ok) return { canWrite: false, canPublish: false };
  const permissions = result.data.permissions;
  return {
    canWrite: permissions.includes("prompts:write"),
    canPublish: permissions.includes("prompts:publish"),
  };
}
