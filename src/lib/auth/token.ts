import type { components } from "@/lib/api/schema";

/**
 * Cookie helpers shared by the proxy (optimistic checks) and the server
 * code. No "server-only" import here: proxy.ts must be able to load it.
 * The JWT is only decoded, never verified: the API stays the authority.
 */

export type WebRole = components["schemas"]["AdminRole"];

export const TOKEN_COOKIE = "kumakaan_token";
export const EMAIL_COOKIE = "kumakaan_email";

export type TokenClaims = {
  role: WebRole;
  /** Expiry, in seconds since the epoch. */
  exp?: number;
};

export function readClaims(jwt: string): TokenClaims | null {
  const payload = jwt.split(".")[1];
  if (!payload) return null;
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims: unknown = JSON.parse(json);
    if (typeof claims !== "object" || claims === null) return null;
    const { role, exp } = claims as { role?: unknown; exp?: unknown };
    if (role !== "ADMIN" && role !== "COLLABORATOR") return null;
    if (typeof exp === "number" && exp * 1000 <= Date.now()) return null;
    return { role, exp: typeof exp === "number" ? exp : undefined };
  } catch {
    return null;
  }
}

export function homePath(role: WebRole): "/admin" | "/collaborator" {
  return role === "ADMIN" ? "/admin" : "/collaborator";
}
