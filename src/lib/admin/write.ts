import "server-only";
import { redirect } from "next/navigation";
import { authedApi, type ApiClient } from "@/lib/api/client";

export type AdminWrite<T> = { ok: true; data: T } | { ok: false; message: string };

const NETWORK_MESSAGE = "Connexion impossible. Vérifiez votre connexion internet, puis réessayez.";

/** Message of the API when it is meant to be read (French, written for the user). */
export function apiMessage(error: unknown): string | null {
  const details = (error as { error?: { details?: { errors?: { msg?: unknown }[] } } } | undefined)?.error?.details;
  // A refused field comes with its own sentence ("Le mot de passe doit contenir..."): more useful than the general one.
  const fieldMessages = (details?.errors ?? []).map((item) => item.msg).filter((msg): msg is string => typeof msg === "string");
  if (fieldMessages.length > 0) return fieldMessages.join(" ");
  const message = (error as { error?: { message?: unknown } } | undefined)?.error?.message;
  return typeof message === "string" && message.length > 0 ? message : null;
}

function fallback(status: number): string {
  switch (status) {
    case 403:
      return "Votre rôle ne permet pas cette action. Demandez à un super-administrateur de vous donner l’accès.";
    case 404:
      return "Cet élément n’existe plus. Rechargez la page, puis réessayez.";
    case 409:
      return "Cette action n’est pas possible dans l’état actuel. Rechargez la page, puis réessayez.";
    case 422:
      return "Une information n’est pas valide. Vérifiez les champs, puis réessayez.";
    case 429:
      return "Trop d’actions à la suite. Patientez un instant, puis réessayez.";
    default:
      return "Un problème est survenu de notre côté. Réessayez dans un instant.";
  }
}

type Call<T> = (api: ApiClient) => Promise<{ data?: T; error?: unknown; response: Response }>;

/**
 * Runs a change on the API. The French message sent by the API is shown for
 * refusals it explains (duplicate email, last administrator, weak password...).
 * A 401 sends the user back to the login page.
 */
export async function runAdminWrite<T>(
  run: Call<T>,
  /** Messages that replace the API one for given statuses. */
  overrides: Partial<Record<number, string>> = {},
): Promise<AdminWrite<T>> {
  const api = await authedApi();
  let outcome: { data?: T; error?: unknown; response: Response };
  try {
    outcome = await run(api);
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
  const { data, error, response } = outcome;
  if (response.status === 401 && !overrides[401]) redirect("/login?expired=1");
  if (!response.ok) {
    const own = overrides[response.status];
    if (own) return { ok: false, message: own };
    const explained = [400, 409, 422].includes(response.status) ? apiMessage(error) : null;
    return { ok: false, message: explained ?? fallback(response.status) };
  }
  return { ok: true, data: data as T };
}

/** Every item of a paged list, fetched page by page (the API returns at most 100 per call). */
export async function fetchAll<T>(
  page: (offset: number, limit: number) => Promise<{ items: T[]; total: number } | null>,
): Promise<T[] | null> {
  const limit = 100;
  const all: T[] = [];
  for (let offset = 0; offset < 2000; offset += limit) {
    const part = await page(offset, limit);
    if (!part) return null;
    all.push(...part.items);
    if (all.length >= part.total || part.items.length === 0) break;
  }
  return all;
}
