import { spaceForRole, type Space } from "@/config/roles";

/**
 * Cookie names and helpers shared by the proxy (optimistic checks) and the
 * server code. No "server-only" import here: proxy.ts must be able to load
 * it. The API stays the authority: the cookies only drive redirections.
 */

export const TOKEN_COOKIE = "kumakaan_token";
export const REFRESH_COOKIE = "kumakaan_refresh";
export const EMAIL_COOKIE = "kumakaan_email";
export const ROLE_COOKIE = "kumakaan_role";
export const NAME_COOKIE = "kumakaan_name";

/** Lifetime of the refresh token and of the cookies that outlive the access token. */
export const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
  /** Validity of the access token, in seconds. */
  expiresIn: number;
};

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function homePath(role: string): Space {
  return spaceForRole(role);
}
