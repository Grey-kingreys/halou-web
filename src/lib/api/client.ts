import "server-only";
import createClient, { type Client } from "openapi-fetch";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TOKEN_COOKIE } from "@/lib/auth/token";
import type { paths } from "./schema";

/** Origin of the API, without the /api/v1 prefix (paths already carry it). */
const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3000";

export type ApiClient = Client<paths>;

/** Client without credentials, for public routes such as the login. */
export const publicApi: ApiClient = createClient<paths>({ baseUrl });

/** Client authenticated with the JWT stored in the httpOnly cookie. */
export async function authedApi(): Promise<ApiClient> {
  const jwt = (await cookies()).get(TOKEN_COOKIE)?.value;
  return createClient<paths>({
    baseUrl,
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : undefined,
  });
}

/**
 * Why a call did not return data, so the UI can pick a human message:
 * - unreachable: network failure, the API could not be contacted;
 * - forbidden: the API answered 403 (account without the required role);
 * - not-ready: the API answered 501 (feature not built yet);
 * - failed: any other error status.
 */
export type ApiFailure = "unreachable" | "forbidden" | "not-ready" | "failed";

export type ApiResult<T> =
  | { ok: true; data: T; response: Response }
  | { ok: false; failure: ApiFailure };

/**
 * Runs an authenticated call and maps the outcome. A 401 sends the user
 * back to the login page (expired or revoked JWT).
 */
export async function callApi<T>(
  run: (api: ApiClient) => Promise<{ data?: T; response: Response }>,
): Promise<ApiResult<T>> {
  const api = await authedApi();
  let outcome: { data?: T; response: Response };
  try {
    outcome = await run(api);
  } catch {
    return { ok: false, failure: "unreachable" };
  }
  const { data, response } = outcome;
  if (response.status === 401) redirect("/login?expired=1");
  if (response.status === 403) return { ok: false, failure: "forbidden" };
  if (response.status === 501) return { ok: false, failure: "not-ready" };
  if (!response.ok || data === undefined) return { ok: false, failure: "failed" };
  return { ok: true, data, response };
}
