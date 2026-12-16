import "server-only";
import { cookies } from "next/headers";
import { apiWithToken } from "@/lib/api/client";
import {
  EMAIL_COOKIE,
  NAME_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
  cookieOptions,
  type SessionTokens,
} from "./token";

/**
 * Opens the session after the API issued tokens (login or invitation): reads the profile
 * and stores the tokens and the profile in the httpOnly cookies the proxy relies on.
 * Returns the role of the account (to pick its home page), or null if the profile could not be read.
 * Network errors are thrown: the caller shows a message.
 */
export async function startSession(tokens: SessionTokens): Promise<string | null> {
  const me = (await apiWithToken(tokens.accessToken).GET("/api/v1/auth/me")).data;
  if (!me) return null;

  const store = await cookies();
  store.set(TOKEN_COOKIE, tokens.accessToken, cookieOptions(tokens.expiresIn));
  store.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(REFRESH_MAX_AGE));
  store.set(EMAIL_COOKIE, me.email, cookieOptions(REFRESH_MAX_AGE));
  store.set(ROLE_COOKIE, me.role, cookieOptions(REFRESH_MAX_AGE));
  if (me.fullName) {
    store.set(NAME_COOKIE, me.fullName, cookieOptions(REFRESH_MAX_AGE));
  } else {
    store.delete(NAME_COOKIE);
  }
  return me.role;
}
