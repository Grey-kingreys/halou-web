import "server-only";
import { redirect } from "next/navigation";
import { authedApi, callApi, type ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { loadMissions } from "@/lib/missions/data";
import type { Mission, MissionLanguage } from "@/lib/missions/group";

export type Voice = components["schemas"]["RecordingAdminOut"];
export type VoiceStatus = components["schemas"]["RecordingStatus"];

/** Number of voices shown per page. */
export const PAGE_SIZE = 12;
/** The API returns at most 100 voices per call. */
const MAX_LIMIT = 100;

export type VoiceFilters = {
  language: string;
  status: string;
  /** Id of a mission (the id of its first instruction), or empty. */
  mission: string;
  page: number;
};

export type VoicesData = {
  voices: Voice[];
  total: number;
  missions: Mission[];
  languages: MissionLanguage[];
  /** Mission of each voice, by the id of its instruction. */
  missionByPrompt: Map<string, Mission>;
};

export type VoicesResult =
  | { ok: true; data: VoicesData }
  | { ok: false; failure: ApiFailure };

/** What the signed-in account may do with voices. */
export type VoiceRights = {
  canListen: boolean;
  canReview: boolean;
};

/** Mission of each instruction, by the id of the instruction. */
export function indexByPrompt(missions: Mission[]): Map<string, Mission> {
  const index = new Map<string, Mission>();
  for (const mission of missions) {
    for (const prompt of mission.prompts) index.set(prompt.id, mission);
  }
  return index;
}

const statuses: VoiceStatus[] = ["en_attente", "valide", "rejete", "retire"];

function asStatus(value: string): VoiceStatus | undefined {
  return statuses.find((status) => status === value);
}

async function fetchPage(promptId: string | undefined, filters: VoiceFilters, offset: number, limit: number) {
  return callApi((api) =>
    api.GET("/api/v1/admin/recordings", {
      params: {
        query: {
          limit,
          offset,
          languageCode: filters.language || undefined,
          status: asStatus(filters.status),
          promptId,
        },
      },
    }),
  );
}

/** One page of voices, with the missions and languages needed to describe them. */
export async function loadVoices(filters: VoiceFilters): Promise<VoicesResult> {
  const missionsResult = await loadMissions();
  if (!missionsResult.ok) return missionsResult;
  const { missions, languages } = missionsResult.data;
  const offset = (filters.page - 1) * PAGE_SIZE;
  const chosen = filters.mission ? missions.find((mission) => mission.id === filters.mission) : undefined;
  if (filters.mission && !chosen) {
    // Unknown mission (old link, deleted mission): nothing to show, the page explains it.
    return {
      ok: true,
      data: { voices: [], total: 0, missions, languages, missionByPrompt: indexByPrompt(missions) },
    };
  }

  let voices: Voice[];
  let total: number;
  if (chosen && !filters.language) {
    // The API filters on one instruction at a time: a mission has one per language, so merge them.
    const parts = await Promise.all(
      chosen.prompts.map((prompt) => fetchPage(prompt.id, filters, 0, MAX_LIMIT)),
    );
    const failed = parts.find((part) => !part.ok);
    if (failed && !failed.ok) return failed;
    const items = parts.flatMap((part) => (part.ok ? part.data.items : []));
    items.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
    voices = items.slice(offset, offset + PAGE_SIZE);
    total = parts.reduce((sum, part) => sum + (part.ok ? part.data.total : 0), 0);
  } else {
    const promptId = chosen ? chosen.byLanguage.get(filters.language)?.id : undefined;
    if (chosen && !promptId) {
      // The mission has no instruction in this language: nothing can have been received.
      return {
        ok: true,
        data: { voices: [], total: 0, missions, languages, missionByPrompt: indexByPrompt(missions) },
      };
    }
    const result = await fetchPage(promptId, filters, offset, PAGE_SIZE);
    if (!result.ok) return result;
    voices = result.data.items;
    total = result.data.total;
  }

  return {
    ok: true,
    data: { voices, total, missions, languages, missionByPrompt: indexByPrompt(missions) },
  };
}

export type VoiceDetail =
  | { ok: true; voice: Voice; mission: Mission | null; languageName: string }
  | { ok: false; failure: ApiFailure | "missing" };

/** One voice with its mission. */
export async function loadVoice(id: string): Promise<VoiceDetail> {
  const api = await authedApi();
  let outcome;
  try {
    outcome = await api.GET("/api/v1/admin/recordings/{recording_id}", {
      params: { path: { recording_id: id } },
    });
  } catch {
    return { ok: false, failure: "unreachable" };
  }
  const { data, response } = outcome;
  if (response.status === 401) redirect("/login?expired=1");
  if (response.status === 404) return { ok: false, failure: "missing" };
  if (response.status === 403) return { ok: false, failure: "forbidden" };
  if (response.status === 501) return { ok: false, failure: "not-ready" };
  if (!response.ok || !data) return { ok: false, failure: "failed" };

  const missionsResult = await loadMissions();
  const missions = missionsResult.ok ? missionsResult.data.missions : [];
  const languages = missionsResult.ok ? missionsResult.data.languages : [];
  const mission = data.promptId ? indexByPrompt(missions).get(data.promptId) ?? null : null;
  const languageName = languages.find((language) => language.code === data.languageCode)?.name ?? data.languageCode;
  return { ok: true, voice: data, mission, languageName };
}

/** Rights of the signed-in account on voices. Without answer, read only. */
export async function loadVoiceRights(): Promise<VoiceRights> {
  const result = await callApi((api) => api.GET("/api/v1/auth/me"));
  if (!result.ok) return { canListen: false, canReview: false };
  const permissions = result.data.permissions;
  return {
    canListen: permissions.includes("recordings:read"),
    canReview: permissions.includes("recordings:review"),
  };
}
