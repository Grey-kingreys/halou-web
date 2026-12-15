import createClient from "openapi-fetch";
import type { paths } from "@/lib/api/schema";
import type { SessionTokens } from "./token";

/**
 * Exchanges a refresh token for a new pair of tokens. Called by the proxy
 * when the access cookie has expired. Returns null when the API refuses
 * the refresh token (expired or revoked) or cannot be reached.
 * No "server-only" import: proxy.ts must be able to load this file.
 */
export async function refreshSession(
  refreshToken: string,
): Promise<SessionTokens | null> {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return null;
  try {
    const { data } = await createClient<paths>({ baseUrl }).POST(
      "/api/v1/auth/refresh",
      { body: { refreshToken } },
    );
    return data ?? null;
  } catch {
    return null;
  }
}
