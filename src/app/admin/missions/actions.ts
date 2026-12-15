"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fileProblem, hasFile } from "@/lib/missions/files";
import { loadLanguages, loadMissions } from "@/lib/missions/data";
import { publishBlocker, type Mission } from "@/lib/missions/group";
import {
  failure,
  success,
  type ActionState,
} from "@/lib/missions/state";
import { isCreatableTheme } from "@/lib/missions/themes";
import { runWrite, sendAudio, sendImage } from "@/lib/missions/write";

const MAX_QUOTA = 100000;
const MAX_TEXT = 500;
const MAX_WORD = 80;

function refreshMissions() {
  revalidatePath("/admin/missions", "layout");
}

function parseQuota(value: FormDataEntryValue | null): number | null {
  const quota = Number(String(value ?? "").trim());
  return Number.isInteger(quota) && quota >= 1 && quota <= MAX_QUOTA ? quota : null;
}

const QUOTA_MESSAGE = `Indiquez un nombre entier de voix, entre 1 et ${MAX_QUOTA.toLocaleString("fr-FR")}.`;

const GONE_MESSAGE = "Cette mission n’existe plus. Revenez à la liste des missions.";

type Found =
  | { kind: "found"; mission: Mission; languageNames: Map<string, string> }
  | { kind: "missing" }
  | { kind: "unavailable" };

async function findMission(missionId: FormDataEntryValue | null): Promise<Found> {
  const result = await loadMissions();
  if (!result.ok) return { kind: "unavailable" };
  const mission = result.data.missions.find((candidate) => candidate.id === missionId);
  if (!mission) return { kind: "missing" };
  const languageNames = new Map(result.data.languages.map((language) => [language.code, language.name]));
  return { kind: "found", mission, languageNames };
}

const UNAVAILABLE_MESSAGE = "Impossible de charger la mission pour le moment. Réessayez dans un instant.";

function notFound(found: Exclude<Found, { kind: "found" }>): ActionState {
  return failure(found.kind === "missing" ? GONE_MESSAGE : UNAVAILABLE_MESSAGE);
}

/** Creates a draft mission: one instruction per language, with the shared image. */
export async function createMission(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fields: Record<string, string> = {};
  const word = String(formData.get("word") ?? "").trim();
  const text = String(formData.get("text") ?? "").trim();
  const theme = String(formData.get("theme") ?? "");
  const quota = parseQuota(formData.get("quota"));
  const image = formData.get("image");

  if (!word) fields.word = "Écrivez le mot en français.";
  else if (word.length > MAX_WORD) fields.word = `Ce mot est trop long (${MAX_WORD} caractères au maximum).`;
  if (!text) fields.text = "Écrivez la phrase en français.";
  else if (text.length > MAX_TEXT) fields.text = `Cette phrase est trop longue (${MAX_TEXT} caractères au maximum).`;
  if (!isCreatableTheme(theme)) fields.theme = "Choisissez un thème dans la liste.";
  if (quota === null) fields.quota = QUOTA_MESSAGE;
  if (!hasFile(image)) fields.image = "Ajoutez l’image que les contributeurs devront décrire.";
  else {
    const problem = fileProblem(image, "image");
    if (problem) fields.image = problem;
  }

  const languagesResult = await loadLanguages();
  if (!languagesResult.ok) {
    return failure("Impossible de charger les langues pour le moment. Réessayez dans un instant.");
  }
  const languages = languagesResult.data;
  if (languages.length === 0) {
    return failure("Aucune langue n’est ouverte à la collecte. Ouvrez une langue avant de créer une mission.");
  }

  const audios = new Map<string, File>();
  for (const language of languages) {
    const audio = formData.get(`audio-${language.code}`);
    if (!hasFile(audio)) continue;
    const problem = fileProblem(audio, "audio");
    if (problem) fields[`audio-${language.code}`] = problem;
    else audios.set(language.code, audio);
  }

  if (Object.keys(fields).length > 0 || !hasFile(image) || quota === null || !isCreatableTheme(theme)) {
    return failure("Certaines informations sont à corriger. Regardez les messages en rouge.", fields);
  }

  const createdIds: string[] = [];
  let problem: string | null = null;
  for (const language of languages) {
    const created = await runWrite((api) =>
      api.POST("/api/v1/admin/prompts", {
        body: {
          languageCode: language.code,
          kind: "decrire_image",
          theme,
          wordFr: word,
          sentenceFr: text,
          textFr: text,
          targetRecordings: quota,
        },
      }),
    );
    if (!created.ok) {
      problem = created.message;
      break;
    }
    createdIds.push(created.data.id);
    const picture = await sendImage(created.data.id, image);
    if (!picture.ok) {
      problem = picture.message;
      break;
    }
    const audio = audios.get(language.code);
    if (audio) {
      const voice = await sendAudio(created.data.id, audio);
      if (!voice.ok) {
        problem = `${language.name} : ${voice.message}`;
        break;
      }
    }
  }

  if (problem) {
    // Nothing is kept half-built: remove what was created, the user starts again.
    for (const id of createdIds) {
      await runWrite((api) =>
        api.DELETE("/api/v1/admin/prompts/{prompt_id}", { params: { path: { prompt_id: id } } }),
      );
    }
    return failure(`La mission n’a pas été créée. ${problem}`);
  }

  refreshMissions();
  redirect(`/admin/missions/${createdIds[0]}?created=1`);
}

/** Replaces the image of a mission, in every language. */
export async function replaceImage(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const image = formData.get("image");
  if (!hasFile(image)) return failure("Choisissez d’abord une image.", { image: "Choisissez une image." });
  const problem = fileProblem(image, "image");
  if (problem) return failure(problem, { image: problem });

  const found = await findMission(formData.get("missionId"));
  if (found.kind !== "found") return notFound(found);
  const { mission } = found;
  for (const prompt of mission.prompts) {
    const sent = await sendImage(prompt.id, image);
    if (!sent.ok) return failure(sent.message, { image: sent.message });
  }
  refreshMissions();
  return success("L’image a été remplacée.");
}

/** Replaces the spoken instruction of one language, creating it if the language was missing. */
export async function replaceAudio(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const audio = formData.get("audio");
  if (!hasFile(audio)) return failure("Choisissez d’abord un fichier son ou enregistrez-vous.");
  const problem = fileProblem(audio, "audio");
  if (problem) return failure(problem);

  const found = await findMission(formData.get("missionId"));
  if (found.kind !== "found") return notFound(found);
  const { mission } = found;
  const languageCode = String(formData.get("languageCode") ?? "");
  let promptId = mission.byLanguage.get(languageCode)?.id;

  if (!promptId) {
    const created = await runWrite((api) =>
      api.POST("/api/v1/admin/prompts", {
        body: {
          languageCode,
          kind: mission.kind,
          theme: isCreatableTheme(mission.theme) ? mission.theme : "vie_quotidienne",
          wordFr: mission.wordFr,
          sentenceFr: mission.sentenceFr,
          textFr: mission.prompts[0].textFr,
          targetRecordings: mission.quota,
        },
      }),
    );
    if (!created.ok) return failure(created.message);
    promptId = created.data.id;
  }
  const sent = await sendAudio(promptId, audio);
  if (!sent.ok) return failure(sent.message);
  refreshMissions();
  return success("La consigne audio a été remplacée.");
}

/** Changes the number of voices wanted in each language. */
export async function updateQuota(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const quota = parseQuota(formData.get("quota"));
  if (quota === null) return failure(QUOTA_MESSAGE, { quota: QUOTA_MESSAGE });
  const found = await findMission(formData.get("missionId"));
  if (found.kind !== "found") return notFound(found);
  const { mission } = found;
  for (const prompt of mission.prompts) {
    const updated = await runWrite((api) =>
      api.PATCH("/api/v1/admin/prompts/{prompt_id}", {
        params: { path: { prompt_id: prompt.id } },
        body: { targetRecordings: quota },
      }),
    );
    if (!updated.ok) return failure(updated.message);
  }
  refreshMissions();
  return success("Le nombre de voix visées a été enregistré.");
}

/** Publishes a mission to the phones, or takes it back. */
export async function changePublication(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const publish = formData.get("to") === "publish";
  const found = await findMission(formData.get("missionId"));
  if (found.kind !== "found") return notFound(found);
  const { mission, languageNames } = found;

  const done: string[] = [];
  const blocked: string[] = [];
  for (const prompt of mission.prompts) {
    const name = languageNames.get(prompt.languageCode) ?? prompt.languageCode;
    if (publish) {
      if (prompt.status === "Publié" || prompt.status === "Archivé") continue;
      // The French word and sentence are checked by the API, which answers with what is missing.
      const blocker = publishBlocker(prompt, { texts: false });
      if (blocker) {
        blocked.push(`${name} (${blocker})`);
        continue;
      }
    } else if (prompt.status !== "Publié") continue;

    const changed = await runWrite((api) =>
      api.POST("/api/v1/admin/prompts/{prompt_id}/status", {
        params: { path: { prompt_id: prompt.id } },
        body: { status: publish ? "Publié" : "Dépublié" },
      }),
    );
    if (!changed.ok) return failure(changed.message);
    done.push(name);
  }

  refreshMissions();
  if (publish) {
    if (done.length === 0 && blocked.length > 0) {
      return failure(`La mission n’a pas pu être publiée : ${blocked.join(", ")}.`);
    }
    const notice = blocked.length > 0 ? ` Pas encore publiée en : ${blocked.join(", ")}.` : "";
    return success(`La mission est publiée (${done.join(", ")}).${notice}`);
  }
  return success("La mission est dépubliée. Les contributeurs ne la voient plus.");
}

/** Changes the French word and sentence of a mission, in every language. */
export async function updateTexts(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const word = String(formData.get("word") ?? "").trim();
  const text = String(formData.get("text") ?? "").trim();
  const fields: Record<string, string> = {};
  if (!word) fields.word = "Écrivez le mot en français.";
  else if (word.length > MAX_WORD) fields.word = `Ce mot est trop long (${MAX_WORD} caractères au maximum).`;
  if (!text) fields.text = "Écrivez la phrase en français.";
  else if (text.length > MAX_TEXT) fields.text = `Cette phrase est trop longue (${MAX_TEXT} caractères au maximum).`;
  if (Object.keys(fields).length > 0) return failure(Object.values(fields)[0], fields);

  const found = await findMission(formData.get("missionId"));
  if (found.kind !== "found") return notFound(found);
  for (const prompt of found.mission.prompts) {
    const updated = await runWrite((api) =>
      api.PATCH("/api/v1/admin/prompts/{prompt_id}", {
        params: { path: { prompt_id: prompt.id } },
        body: { wordFr: word, sentenceFr: text, textFr: text },
      }),
    );
    if (!updated.ok) return failure(updated.message);
  }
  refreshMissions();
  return success("Le mot et la phrase ont été enregistrés.");
}
