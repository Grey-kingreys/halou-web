import "server-only";
import { callApi, type ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type AdminLanguage = components["schemas"]["LanguageAdminOut"];

export type LanguagesResult =
  | { ok: true; languages: AdminLanguage[] }
  | { ok: false; failure: ApiFailure };

export type LanguageResult =
  | { ok: true; language: AdminLanguage }
  | { ok: false; failure: ApiFailure | "missing" };

/** What the signed-in account may do with languages. */
export type LanguageRights = {
  canManage: boolean;
};

/** Every language, open to collection or still in draft, in display order. */
export async function loadAdminLanguages(): Promise<LanguagesResult> {
  const result = await callApi((api) => api.GET("/api/v1/admin/languages"));
  if (!result.ok) return result;
  return { ok: true, languages: [...result.data].sort((a, b) => a.sortOrder - b.sortOrder) };
}

/** One language by its code. */
export async function loadAdminLanguage(code: string): Promise<LanguageResult> {
  const result = await loadAdminLanguages();
  if (!result.ok) return result;
  const language = result.languages.find((candidate) => candidate.code === code);
  return language ? { ok: true, language } : { ok: false, failure: "missing" };
}

/** Rights of the signed-in account on languages. Without answer, read only. */
export async function loadLanguageRights(): Promise<LanguageRights> {
  const result = await callApi((api) => api.GET("/api/v1/auth/me"));
  if (!result.ok) return { canManage: false };
  return { canManage: result.data.permissions.includes("languages:manage") };
}

export type VoiceGuide = components["schemas"]["VoiceGuideOut"];

/** The voice guides a language expects (key and what each one says), with those already recorded. */
export async function loadVoiceGuides(
  code: string,
): Promise<
  | { ok: true; expected: { key: string; says: string }[]; recorded: Map<string, VoiceGuide> }
  | { ok: false; failure: ApiFailure }
> {
  const [options, guides] = await Promise.all([
    callApi((api) => api.GET("/api/v1/profile-options")),
    callApi((api) =>
      api.GET("/api/v1/admin/languages/{code}/voice-guides", { params: { path: { code } } }),
    ),
  ]);
  if (!options.ok) return options;
  if (!guides.ok) return guides;
  return {
    ok: true,
    expected: Object.entries(options.data.voiceGuideKeys).map(([key, says]) => ({ key, says })),
    recorded: new Map(guides.data.map((guide) => [guide.key, guide])),
  };
}
